import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { Deployment, DeploymentStatus, Model, ModelStatus } from '../../database/entities';

@Injectable()
export class DeploymentService {
  constructor(
    @InjectRepository(Deployment)
    private readonly deploymentRepository: Repository<Deployment>,
    @InjectRepository(Model)
    private readonly modelRepository: Repository<Model>,
    @InjectQueue('deployment')
    private readonly deploymentQueue: Queue,
  ) {}

  async findAll() {
    return this.deploymentRepository.find({
      relations: { model: true },
      order: { createdAt: 'DESC' },
    });
  }

  async deploy(modelId: string) {
    const model = await this.modelRepository.findOne({ where: { id: modelId } });
    if (!model) throw new NotFoundException('Model not found');

    const deployment = this.deploymentRepository.create({
      modelId,
      status: DeploymentStatus.PENDING,
    });
    const saved = await this.deploymentRepository.save(deployment);

    await this.modelRepository.update(modelId, { status: ModelStatus.DEPLOYING });
    await this.deploymentQueue.add('deploy', { deploymentId: saved.id, modelId });

    return saved;
  }

  async stop(deploymentId: string) {
    const deployment = await this.deploymentRepository.findOne({
      where: { id: deploymentId },
    });
    if (!deployment) throw new NotFoundException('Deployment not found');

    deployment.status = DeploymentStatus.STOPPED;
    await this.deploymentRepository.save(deployment);

    await this.modelRepository.update(deployment.modelId, { status: ModelStatus.STOPPED });
    return deployment;
  }

  async getDeployments() {
    return this.findAll();
  }

  async updateStatus(id: string, status: DeploymentStatus, containerId?: string, port?: number) {
    const deployment = await this.deploymentRepository.findOne({ where: { id } });
    if (!deployment) throw new NotFoundException('Deployment not found');

    deployment.status = status;
    if (containerId) deployment.containerId = containerId;
    if (port) deployment.port = port;
    if (status === DeploymentStatus.RUNNING) deployment.startedAt = new Date();

    await this.deploymentRepository.save(deployment);

    if (status === DeploymentStatus.RUNNING) {
      await this.modelRepository.update(deployment.modelId, { status: ModelStatus.RUNNING });
    } else if (status === DeploymentStatus.FAILED) {
      await this.modelRepository.update(deployment.modelId, { status: ModelStatus.FAILED });
    }

    return deployment;
  }
}

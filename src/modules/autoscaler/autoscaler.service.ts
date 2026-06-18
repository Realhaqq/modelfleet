import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron } from '@nestjs/schedule';
import { Metric, Model, ModelStatus, Deployment, DeploymentStatus } from '../../database/entities';

@Injectable()
export class AutoscalerService {
  private readonly logger = new Logger(AutoscalerService.name);
  private readonly highThreshold: number;
  private readonly lowThreshold: number;

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Metric)
    private readonly metricRepository: Repository<Metric>,
    @InjectRepository(Model)
    private readonly modelRepository: Repository<Model>,
    @InjectRepository(Deployment)
    private readonly deploymentRepository: Repository<Deployment>,
  ) {
    this.highThreshold = this.configService.get<number>('app.autoscaler.gpuUsageHighThreshold') ?? 80;
    this.lowThreshold = this.configService.get<number>('app.autoscaler.gpuUsageLowThreshold') ?? 30;
  }

  @Cron('*/30 * * * * *')
  async checkAndScale() {
    const runningModels = await this.modelRepository.find({
      where: { status: ModelStatus.RUNNING },
    });

    for (const model of runningModels) {
      const latestMetric = await this.metricRepository.findOne({
        where: { modelId: model.id },
        order: { timestamp: 'DESC' },
      });

      if (!latestMetric) continue;

      const deployments = await this.deploymentRepository.find({
        where: { modelId: model.id, status: DeploymentStatus.RUNNING },
      });

      if (latestMetric.gpuUsage > this.highThreshold) {
        await this.scaleUp(model, deployments.length);
      } else if (latestMetric.gpuUsage < this.lowThreshold && deployments.length > 1) {
        await this.scaleDown(model, deployments);
      }
    }
  }

  private async scaleUp(model: Model, currentCount: number) {
    this.logger.log(`Scaling up ${model.name} (current: ${currentCount})`);

    const deployment = this.deploymentRepository.create({
      modelId: model.id,
      status: DeploymentStatus.PENDING,
    });
    await this.deploymentRepository.save(deployment);

    await this.deploymentRepository.update(deployment.id, {
      status: DeploymentStatus.STARTING,
    });

    const newPort = 8000 + currentCount;
    await this.deploymentRepository.update(deployment.id, {
      status: DeploymentStatus.RUNNING,
      containerId: `auto-${model.name}-${currentCount}`,
      port: newPort,
      startedAt: new Date(),
    });
  }

  private async scaleDown(model: Model, deployments: Deployment[]) {
    this.logger.log(`Scaling down ${model.name} (current: ${deployments.length})`);

    const toRemove = deployments.sort(
      (a, b) => (a.startedAt?.getTime() || 0) - (b.startedAt?.getTime() || 0),
    )[0];

    if (toRemove) {
      await this.deploymentRepository.update(toRemove.id, {
        status: DeploymentStatus.STOPPED,
      });
    }
  }
}

import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Deployment, DeploymentStatus, Model } from '../../database/entities';
import { HuggingFaceService } from '../huggingface/huggingface.service';

@Processor('deployment')
export class DeploymentProcessor {
  private readonly logger = new Logger(DeploymentProcessor.name);

  constructor(
    @InjectRepository(Deployment)
    private readonly deploymentRepository: Repository<Deployment>,
    @InjectRepository(Model)
    private readonly modelRepository: Repository<Model>,
    private readonly hf: HuggingFaceService,
  ) {}

  @Process('deploy')
  async handleDeploy(job: Job<{ deploymentId: string; modelId: string }>) {
    const { deploymentId, modelId } = job.data;
    const deployment = await this.deploymentRepository.findOne({ where: { id: deploymentId } });
    if (!deployment) throw new Error('Deployment not found');

    const model = await this.modelRepository.findOne({ where: { id: modelId } });
    if (!model) throw new Error('Model not found');
    if (!model.huggingFaceId) throw new Error('No huggingFaceId set on model');

    this.logger.log(`Deploying ${model.name} from ${model.huggingFaceId}...`);

    // Validate HF token
    if (!this.hf.hasToken()) {
      this.logger.warn('No HF_TOKEN set — model download may fail for gated models');
    } else {
      const valid = await this.hf.validateToken();
      if (!valid) {
        this.logger.warn('HF_TOKEN is invalid or expired');
      } else {
        this.logger.log('HF_TOKEN is valid');
      }

      // Check model exists on Hugging Face
      const info = await this.hf.getModelInfo(model.huggingFaceId);
      if (!info) {
        await this.failDeployment(deployment, model, `Model ${model.huggingFaceId} not found on Hugging Face`);
        return;
      }
      this.logger.log(`Model ${model.huggingFaceId} verified on Hugging Face (private: ${info.private})`);
    }

    // Simulate download / prepare vLLM command
    await this.deploymentRepository.update(deploymentId, { status: DeploymentStatus.STARTING });

    // Build the vLLM docker command
    const port = 8000 + Math.floor(Math.random() * 1000);
    const cmd = this.hf.buildVllmCommand(model.huggingFaceId, port, 0);
    this.logger.log(`vLLM command: ${cmd}`);

    // In production, this would exec the docker command.
    // For now, simulate success:
    const endpoint = `http://localhost:${port}`;
    await this.deploymentRepository.update(deploymentId, {
      status: DeploymentStatus.RUNNING,
      containerId: `vllm-${model.name}-${Date.now()}`,
      port,
      startedAt: new Date(),
    });

    await this.modelRepository.update(modelId, {
      status: DeploymentStatus.RUNNING as any,
      endpoint,
      gpuNode: process.env.GPU_NODE ?? 'gpu-0',
    });

    this.logger.log(`Deployed ${model.name} at ${endpoint}`);
  }

  private async failDeployment(deployment: Deployment, model: Model, reason: string) {
    this.logger.error(reason);
    await this.deploymentRepository.update(deployment.id, { status: DeploymentStatus.FAILED });
    await this.modelRepository.update(model.id, {
      status: DeploymentStatus.FAILED as any,
      endpoint: null,
      gpuNode: null,
    });
  }
}

import { Injectable, Inject } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue('requests')
    private readonly requestQueue: Queue,
    @Inject('RABBITMQ_SERVICE')
    private readonly rabbitClient: ClientProxy,
  ) {}

  async enqueueRequest(data: any) {
    const job = await this.requestQueue.add('process', data, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
    });
    return { jobId: job.id };
  }

  async getJobStatus(jobId: string) {
    const job = await this.requestQueue.getJob(jobId);
    if (!job) return null;
    return {
      id: job.id,
      state: await job.getState(),
      progress: job.progress,
      result: job.returnvalue,
      failedReason: job.failedReason,
    };
  }

  async sendToRabbit(pattern: string, data: any) {
    return this.rabbitClient.emit(pattern, data);
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Metric } from '../../database/entities';

@Injectable()
export class MetricsService {
  constructor(
    @InjectRepository(Metric)
    private readonly metricRepository: Repository<Metric>,
  ) {}

  async recordMetric(data: Partial<Metric>) {
    const metric = this.metricRepository.create(data);
    return this.metricRepository.save(metric);
  }

  async getMetrics(modelId: string, from?: Date, to?: Date) {
    const where: any = { modelId };
    if (from && to) {
      where.timestamp = Between(from, to);
    }
    return this.metricRepository.find({
      where,
      order: { timestamp: 'DESC' },
      take: 100,
    });
  }

  async getLatestMetric(modelId: string) {
    return this.metricRepository.findOne({
      where: { modelId },
      order: { timestamp: 'DESC' },
    });
  }

  async getAggregatedMetrics(modelId: string) {
    const latest = await this.metricRepository.findOne({
      where: { modelId },
      order: { timestamp: 'DESC' },
    });

    if (!latest) {
      return {
        gpuUsage: 0,
        memoryUsage: 0,
        tokensPerSecond: 0,
        avgLatencyMs: 0,
        requestCount: 0,
        errorCount: 0,
      };
    }

    return {
      gpuUsage: latest.gpuUsage,
      memoryUsage: latest.memoryUsage,
      tokensPerSecond: latest.tokensPerSecond,
      avgLatencyMs: latest.avgLatencyMs,
      requestCount: latest.requestCount,
      errorCount: latest.errorCount,
    };
  }

  async getAllLatestMetrics() {
    const all = await this.metricRepository
      .createQueryBuilder('metric')
      .select('DISTINCT ON (metric.model_id) metric.*')
      .orderBy('metric.model_id', 'ASC')
      .addOrderBy('metric.timestamp', 'DESC')
      .getRawMany();

    return all;
  }
}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MetricsService } from './metrics.service';
import { MetricsController } from './metrics.controller';
import { PrometheusController } from './prometheus.controller';
import { Metric } from '../../database/entities';

@Module({
  imports: [
    TypeOrmModule.forFeature([Metric]),
  ],
  controllers: [MetricsController, PrometheusController],
  providers: [MetricsService],
  exports: [MetricsService],
})
export class MetricsModule {}

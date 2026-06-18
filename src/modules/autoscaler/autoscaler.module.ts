import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AutoscalerService } from './autoscaler.service';
import { Metric, Model, Deployment } from '../../database/entities';
import { MetricsModule } from '../metrics/metrics.module';
import { DeploymentModule } from '../deployment/deployment.module';
import { ModelsModule } from '../models/models.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Metric, Model, Deployment]),
    MetricsModule,
    DeploymentModule,
    ModelsModule,
  ],
  providers: [AutoscalerService],
})
export class AutoscalerModule {}

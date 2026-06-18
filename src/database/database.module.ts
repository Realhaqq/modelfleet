import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User, ApiKey, Model, Deployment, Metric, BillingRecord } from './entities';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, ApiKey, Model, Deployment, Metric, BillingRecord]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}

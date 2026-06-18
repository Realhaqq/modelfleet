import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { DeploymentController } from './deployment.controller';
import { DeploymentService } from './deployment.service';
import { DeploymentProcessor } from './deployment.processor';
import { Deployment, Model } from '../../database/entities';
import { HuggingFaceModule } from '../huggingface/huggingface.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Deployment, Model]),
    BullModule.registerQueue({ name: 'deployment' }),
    HuggingFaceModule,
  ],
  controllers: [DeploymentController],
  providers: [DeploymentService, DeploymentProcessor],
  exports: [DeploymentService],
})
export class DeploymentModule {}

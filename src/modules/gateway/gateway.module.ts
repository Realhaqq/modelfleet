import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { GatewayController } from './gateway.controller';
import { GatewayService } from './gateway.service';
import { LoadBalancerModule } from '../load-balancer/load-balancer.module';
import { QueueModule } from '../queue/queue.module';
import { ModelsModule } from '../models/models.module';
import { BillingModule } from '../billing/billing.module';

@Module({
  imports: [
    HttpModule,
    LoadBalancerModule,
    QueueModule,
    ModelsModule,
    BillingModule,
  ],
  controllers: [GatewayController],
  providers: [GatewayService],
})
export class GatewayModule {}

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';
import appConfig from './config/app.config';
import { AuthModule } from './modules/auth/auth.module';
import { ModelsModule } from './modules/models/models.module';
import { DeploymentModule } from './modules/deployment/deployment.module';
import { GatewayModule } from './modules/gateway/gateway.module';
import { LoadBalancerModule } from './modules/load-balancer/load-balancer.module';
import { QueueModule } from './modules/queue/queue.module';
import { MetricsModule } from './modules/metrics/metrics.module';
import { AutoscalerModule } from './modules/autoscaler/autoscaler.module';
import { BillingModule } from './modules/billing/billing.module';
import { User, ApiKey, Model, Deployment, Metric, BillingRecord } from './database/entities';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [appConfig],
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('app.database.host'),
        port: config.get<number>('app.database.port'),
        username: config.get<string>('app.database.username'),
        password: config.get<string>('app.database.password'),
        database: config.get<string>('app.database.database'),
        entities: [User, ApiKey, Model, Deployment, Metric, BillingRecord],
        synchronize: true,
      }),
    }),
    ScheduleModule.forRoot(),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const redisConfig = config.get<{ host: string; port: number; password?: string }>('app.redis') ?? { host: 'localhost', port: 6379 };
        const redis: any = { host: redisConfig.host, port: redisConfig.port };
        if (redisConfig.password) {
          redis.password = redisConfig.password;
        }
        return { redis };
      },
    }),
    AuthModule,
    ModelsModule,
    DeploymentModule,
    GatewayModule,
    LoadBalancerModule,
    QueueModule,
    MetricsModule,
    AutoscalerModule,
    BillingModule,
  ],
})
export class AppModule {}

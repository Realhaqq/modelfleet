import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { QueueService } from './queue.service';
import { RequestProcessor } from './request.processor';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'requests' }),
    BullModule.registerQueue({ name: 'deployment' }),
    BullModule.registerQueue({ name: 'metrics' }),
    ClientsModule.registerAsync([
      {
        name: 'RABBITMQ_SERVICE',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [config.get('app.rabbitmq.url')],
            queue: 'modelfleet_queue',
            queueOptions: { durable: true },
          },
        }),
      },
    ]),
  ],
  providers: [QueueService, RequestProcessor],
  exports: [QueueService, BullModule],
})
export class QueueModule {}

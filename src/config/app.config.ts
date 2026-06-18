import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  jwtSecret: process.env.JWT_SECRET ?? 'modelfleet-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  hfToken: process.env.HF_TOKEN ?? '',
  database: {
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    username: process.env.DB_USER ?? 'modelfleet',
    password: process.env.DB_PASSWORD ?? 'modelfleet',
    database: process.env.DB_NAME ?? 'modelfleet',
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    password: process.env.REDIS_PASSWORD ?? undefined,
  },
  rabbitmq: {
    url: process.env.RABBITMQ_URL ?? 'amqp://localhost:5672',
  },
  gateway: {
    modelTimeout: parseInt(process.env.GATEWAY_MODEL_TIMEOUT ?? '30000', 10),
    maxRetries: parseInt(process.env.GATEWAY_MAX_RETRIES ?? '3', 10),
  },
  autoscaler: {
    checkInterval: parseInt(process.env.AUTOSCALER_CHECK_INTERVAL ?? '30000', 10),
    gpuUsageHighThreshold: parseInt(process.env.GPU_USAGE_HIGH_THRESHOLD ?? '80', 10),
    gpuUsageLowThreshold: parseInt(process.env.GPU_USAGE_LOW_THRESHOLD ?? '30', 10),
  },
}));

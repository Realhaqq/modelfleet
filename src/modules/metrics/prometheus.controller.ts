import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import * as promClient from 'prom-client';

@Controller()
export class PrometheusController {
  constructor() {
    promClient.collectDefaultMetrics();
  }

  @Get('metrics')
  async getMetrics(@Res() res: Response) {
    res.set('Content-Type', promClient.register.contentType);
    res.send(await promClient.register.metrics());
  }
}

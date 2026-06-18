import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import * as promClient from 'prom-client';

@Controller()
export class AppController {
  constructor() {
    promClient.collectDefaultMetrics();
  }

  @Get()
  getHealth() {
    return { status: 'ok', service: 'ModelFleet', version: '1.0.0' };
  }

  @Get('metrics')
  async getMetrics(@Res() res: Response) {
    res.set('Content-Type', promClient.register.contentType);
    res.send(await promClient.register.metrics());
  }
}

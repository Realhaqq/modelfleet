import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { MetricsService } from './metrics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Metrics')
@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getAllLatest() {
    return this.metricsService.getAllLatestMetrics();
  }

  @Get(':modelId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getMetrics(
    @Param('modelId') modelId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.metricsService.getMetrics(
      modelId,
      from ? new Date(from) : undefined,
      to ? new Date(to) : undefined,
    );
  }

  @Get(':modelId/latest')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getLatest(@Param('modelId') modelId: string) {
    return this.metricsService.getAggregatedMetrics(modelId);
  }
}

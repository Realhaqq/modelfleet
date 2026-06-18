import { Controller, Post, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DeploymentService } from './deployment.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Model Deployment')
@Controller('deploy')
export class DeploymentController {
  constructor(private readonly deploymentService: DeploymentService) {}

  @Post(':modelId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async deploy(@Param('modelId') modelId: string) {
    return this.deploymentService.deploy(modelId);
  }

  @Post('stop/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async stop(@Param('id') id: string) {
    return this.deploymentService.stop(id);
  }

  @Get('deployments')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getDeployments() {
    return this.deploymentService.getDeployments();
  }
}

import { Controller, Post, Body, Req, UseGuards, HttpCode } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { GatewayService } from './gateway.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ChatCompletionDto } from './dto/chat-completion.dto';

@ApiTags('AI Gateway')
@Controller('v1/chat')
export class GatewayController {
  constructor(private readonly gatewayService: GatewayService) {}

  @Post('completions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async chat(@Req() req, @Body() dto: ChatCompletionDto) {
    return this.gatewayService.routeRequest(req.user.id, dto);
  }

  @Post('completions/async')
  @HttpCode(202)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async chatAsync(@Req() req, @Body() dto: ChatCompletionDto) {
    return this.gatewayService.queueRequest(req.user.id, dto);
  }
}

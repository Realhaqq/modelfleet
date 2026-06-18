import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { LoadBalancerService } from '../load-balancer/load-balancer.service';
import { QueueService } from '../queue/queue.service';
import { ModelsService } from '../models/models.service';

interface ChatRequest {
  messages: { role: string; content: string }[];
  model?: string;
  stream?: boolean;
  temperature?: number;
  max_tokens?: number;
}

@Injectable()
export class GatewayService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly loadBalancer: LoadBalancerService,
    private readonly queueService: QueueService,
    private readonly modelsService: ModelsService,
  ) {}

  async routeRequest(userId: string, request: ChatRequest) {
    const modelName = await this.selectModel(request);

    const endpoint = this.loadBalancer.getEndpoint(modelName);
    if (!endpoint) {
      throw new HttpException('No available model instances', HttpStatus.SERVICE_UNAVAILABLE);
    }

    const payload = {
      model: request.model || modelName,
      messages: request.messages,
      temperature: request.temperature ?? 0.7,
      max_tokens: request.max_tokens ?? 2048,
      stream: request.stream ?? false,
    };

    const timeout = this.configService.get<number>('app.gateway.modelTimeout') ?? 30000;
    const maxRetries = this.configService.get<number>('app.gateway.maxRetries') ?? 3;

    let lastError = new Error('Unknown error');
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const { data } = await firstValueFrom(
          this.httpService.post(`${endpoint}/v1/chat/completions`, payload, {
            timeout,
          }),
        );

        return {
          id: data.id,
          model: data.model,
          choices: data.choices,
          usage: data.usage,
          provider: 'self-hosted',
        };
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        if (attempt < maxRetries - 1) {
          await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        }
      }
    }

    throw new HttpException(
      `Model request failed after ${maxRetries} retries: ${lastError.message}`,
      HttpStatus.BAD_GATEWAY,
    );
  }

  async queueRequest(userId: string, request: ChatRequest) {
    const modelName = await this.selectModel(request);
    const endpoint = this.loadBalancer.getEndpoint(modelName);

    return this.queueService.enqueueRequest({
      userId,
      modelEndpoint: endpoint,
      messages: request.messages,
      parameters: {
        temperature: request.temperature ?? 0.7,
        max_tokens: request.max_tokens ?? 2048,
      },
    });
  }

  private async selectModel(request: ChatRequest): Promise<string> {
    if (request.model) return request.model;

    const lastMessage = request.messages[request.messages.length - 1]?.content || '';
    const type = this.classifyRequest(lastMessage);

    const models = await this.modelsService.findByType(type);
    if (models.length > 0) {
      return models[0].name;
    }

    return 'qwen3-8b';
  }

  private classifyRequest(content: string): string {
    const codeKeywords = ['code', 'function', 'implement', 'build', 'debug', 'api', 'nestjs', 'react', 'python', 'javascript', 'typescript', 'algorithm'];
    const reasoningKeywords = ['reason', 'explain', 'why', 'how', 'analyze', 'compare', 'difference', 'logic', 'math', 'proof'];

    const lower = content.toLowerCase();
    const codeScore = codeKeywords.filter((k) => lower.includes(k)).length;
    const reasoningScore = reasoningKeywords.filter((k) => lower.includes(k)).length;

    if (codeScore > reasoningScore && codeScore >= 2) return 'coding';
    if (reasoningScore > codeScore && reasoningScore >= 2) return 'reasoning';
    return 'chat';
  }
}

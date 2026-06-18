import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BillingRecord } from '../../database/entities';

const RATES = {
  'qwen3-8b': { input: 0.00015, output: 0.0006 },
  'deepseek-r1-distill-8b': { input: 0.00014, output: 0.00055 },
  'llama-3.1-8b': { input: 0.0001, output: 0.0004 },
};

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(BillingRecord)
    private readonly billingRepository: Repository<BillingRecord>,
  ) {}

  async recordUsage(data: {
    userId: string;
    modelId: string;
    modelName: string;
    inputTokens: number;
    outputTokens: number;
  }) {
    const rate = RATES[data.modelName.toLowerCase()] || RATES['qwen3-8b'];
    const cost = (data.inputTokens / 1000) * rate.input + (data.outputTokens / 1000) * rate.output;

    const record = this.billingRepository.create({
      userId: data.userId,
      modelId: data.modelId,
      inputTokens: data.inputTokens,
      outputTokens: data.outputTokens,
      cost,
      currency: 'USD',
    });

    return this.billingRepository.save(record);
  }

  async getUserUsage(userId: string) {
    const records = await this.billingRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 100,
    });

    const total = records.reduce(
      (acc, r) => ({
        inputTokens: acc.inputTokens + r.inputTokens,
        outputTokens: acc.outputTokens + r.outputTokens,
        cost: acc.cost + r.cost,
        totalRequests: acc.totalRequests + 1,
      }),
      { inputTokens: 0, outputTokens: 0, cost: 0, totalRequests: 0 },
    );

    return { records, total };
  }
}

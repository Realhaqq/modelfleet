import { Processor, Process } from '@nestjs/bull';
import type { Job } from 'bull';

@Processor('requests')
export class RequestProcessor {
  @Process('process')
  async handleRequest(job: Job) {
    const { modelEndpoint, messages, parameters } = job.data;

    const response = await fetch(`${modelEndpoint}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'default',
        messages,
        ...parameters,
      }),
    });

    if (!response.ok) {
      throw new Error(`Model returned ${response.status}`);
    }

    const data = await response.json();
    return data;
  }
}

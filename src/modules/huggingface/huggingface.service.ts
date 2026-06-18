import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class HuggingFaceService {
  private readonly logger = new Logger(HuggingFaceService.name);
  private readonly token: string;

  constructor(private readonly config: ConfigService) {
    this.token = this.config.get<string>('app.hfToken') ?? '';
  }

  getToken(): string {
    return this.token;
  }

  hasToken(): boolean {
    return this.token.length > 0;
  }

  async validateToken(): Promise<boolean> {
    if (!this.hasToken()) return false;
    try {
      const res = await fetch('https://huggingface.co/api/whoami-v2', {
        headers: { Authorization: `Bearer ${this.token}` },
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async getModelInfo(modelId: string): Promise<{ exists: boolean; private: boolean } | null> {
    try {
      const headers: Record<string, string> = {};
      if (this.hasToken()) headers['Authorization'] = `Bearer ${this.token}`;
      const res = await fetch(`https://huggingface.co/api/models/${modelId}`, { headers });
      if (!res.ok) return null;
      const data = await res.json();
      return { exists: true, private: data.private ?? false };
    } catch {
      return null;
    }
  }

  buildVllmCommand(modelId: string, port: number, gpuIndex: number): string {
    const tokenArg = this.hasToken() ? `-e HF_TOKEN=${this.token}` : '';
    return `docker run -d --gpus '"device=${gpuIndex}"' --shm-size 8g ${tokenArg} -p ${port}:8000 vllm/vllm-openai:latest --model ${modelId}`;
  }
}

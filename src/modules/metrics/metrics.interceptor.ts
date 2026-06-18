import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import * as promClient from 'prom-client';

const tokensGenerated = new promClient.Counter({
  name: 'model_tokens_generated_total',
  help: 'Total tokens generated',
  labelNames: ['model'],
});

const inferenceDuration = new promClient.Histogram({
  name: 'model_inference_duration_ms',
  help: 'Model inference duration in ms',
  labelNames: ['model'],
  buckets: [100, 500, 1000, 2000, 5000, 10000, 30000],
});

@Injectable()
export class ModelMetricsInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      tap((response) => {
        if (response?.usage) {
          const model = response.model || 'unknown';
          if (response.usage.completion_tokens) {
            tokensGenerated.inc({ model }, response.usage.completion_tokens);
          }
        }
      }),
    );
  }
}

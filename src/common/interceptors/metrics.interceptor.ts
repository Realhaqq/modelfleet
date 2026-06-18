import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import * as promClient from 'prom-client';

const httpRequestCounter = new promClient.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'path', 'status'],
});

const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_ms',
  help: 'HTTP request duration in ms',
  labelNames: ['method', 'path'],
  buckets: [10, 50, 100, 200, 500, 1000, 5000],
});

const activeRequests = new promClient.Gauge({
  name: 'http_active_requests',
  help: 'Number of active requests',
});

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const path = request.route?.path || request.path;

    activeRequests.inc();
    const end = httpRequestDuration.startTimer({ method, path });

    return next.handle().pipe(
      tap({
        next: () => {
          const status = context.switchToHttp().getResponse().statusCode;
          httpRequestCounter.inc({ method, path, status });
          activeRequests.dec();
          end();
        },
        error: () => {
          httpRequestCounter.inc({ method, path, status: 500 });
          activeRequests.dec();
          end();
        },
      }),
    );
  }
}

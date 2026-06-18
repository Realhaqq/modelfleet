import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Model } from './model.entity';

@Entity('metrics')
export class Metric {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'model_id' })
  modelId: string;

  @Column({ name: 'gpu_usage', type: 'float', default: 0 })
  gpuUsage: number;

  @Column({ name: 'memory_usage', type: 'float', default: 0 })
  memoryUsage: number;

  @Column({ name: 'tokens_per_second', type: 'float', default: 0 })
  tokensPerSecond: number;

  @Column({ name: 'request_count', default: 0 })
  requestCount: number;

  @Column({ name: 'error_count', default: 0 })
  errorCount: number;

  @Column({ name: 'avg_latency_ms', type: 'float', default: 0 })
  avgLatencyMs: number;

  @CreateDateColumn({ type: 'timestamp' })
  timestamp: Date;

  @ManyToOne(() => Model, (model) => model.metrics)
  @JoinColumn({ name: 'model_id' })
  model: Model;
}

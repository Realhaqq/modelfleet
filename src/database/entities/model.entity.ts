import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Deployment } from './deployment.entity';
import { Metric } from './metric.entity';

export enum ModelStatus {
  RUNNING = 'running',
  STOPPED = 'stopped',
  DEPLOYING = 'deploying',
  FAILED = 'failed',
}

export enum ModelType {
  CHAT = 'chat',
  REASONING = 'reasoning',
  CODING = 'coding',
  EMBEDDING = 'embedding',
}

@Entity('models')
export class Model {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  provider: string;

  @Column({
    type: 'enum',
    enum: ModelType,
    default: ModelType.CHAT,
  })
  type: ModelType;

  @Column({
    type: 'enum',
    enum: ModelStatus,
    default: ModelStatus.STOPPED,
  })
  status: ModelStatus;

  @Column({ nullable: true })
  endpoint: string;

  @Column({ name: 'gpu_node', nullable: true })
  gpuNode: string;

  @Column({ name: 'hugging_face_id', nullable: true })
  huggingFaceId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => Deployment, (deployment) => deployment.model)
  deployments: Deployment[];

  @OneToMany(() => Metric, (metric) => metric.model)
  metrics: Metric[];
}

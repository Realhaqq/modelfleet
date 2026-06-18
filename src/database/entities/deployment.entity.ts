import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Model } from './model.entity';

export enum DeploymentStatus {
  PENDING = 'pending',
  STARTING = 'starting',
  RUNNING = 'running',
  STOPPED = 'stopped',
  FAILED = 'failed',
}

@Entity('deployments')
export class Deployment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'model_id' })
  modelId: string;

  @Column({
    type: 'enum',
    enum: DeploymentStatus,
    default: DeploymentStatus.PENDING,
  })
  status: DeploymentStatus;

  @Column({ name: 'container_id', nullable: true })
  containerId: string;

  @Column({ name: 'port', nullable: true })
  port: number;

  @Column({ name: 'started_at', nullable: true })
  startedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Model, (model) => model.deployments)
  @JoinColumn({ name: 'model_id' })
  model: Model;
}

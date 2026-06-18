import { Injectable } from '@nestjs/common';

export enum LoadBalanceStrategy {
  ROUND_ROBIN = 'round_robin',
  LEAST_CONNECTIONS = 'least_connections',
  WEIGHTED = 'weighted',
}

interface ModelInstance {
  id: string;
  endpoint: string;
  weight: number;
  activeConnections: number;
}

@Injectable()
export class LoadBalancerService {
  private instances: Map<string, ModelInstance[]> = new Map();
  private counters: Map<string, number> = new Map();
  private strategy: LoadBalanceStrategy = LoadBalanceStrategy.ROUND_ROBIN;

  setStrategy(strategy: LoadBalanceStrategy) {
    this.strategy = strategy;
  }

  registerInstance(modelName: string, instance: ModelInstance) {
    const existing = this.instances.get(modelName) || [];
    existing.push(instance);
    this.instances.set(modelName, existing);
  }

  unregisterInstance(modelName: string, instanceId: string) {
    const existing = this.instances.get(modelName) || [];
    this.instances.set(
      modelName,
      existing.filter((i) => i.id !== instanceId),
    );
  }

  getEndpoint(modelName: string): string | null {
    const instances = this.instances.get(modelName);
    if (!instances || instances.length === 0) return null;

    switch (this.strategy) {
      case LoadBalanceStrategy.ROUND_ROBIN:
        return this.roundRobin(modelName, instances);
      case LoadBalanceStrategy.LEAST_CONNECTIONS:
        return this.leastConnections(instances);
      case LoadBalanceStrategy.WEIGHTED:
        return this.weighted(instances);
      default:
        return this.roundRobin(modelName, instances);
    }
  }

  private roundRobin(modelName: string, instances: ModelInstance[]): string {
    const counter = this.counters.get(modelName) || 0;
    const index = counter % instances.length;
    this.counters.set(modelName, counter + 1);
    return instances[index].endpoint;
  }

  private leastConnections(instances: ModelInstance[]): string {
    const sorted = [...instances].sort((a, b) => a.activeConnections - b.activeConnections);
    return sorted[0].endpoint;
  }

  private weighted(instances: ModelInstance[]): string {
    const totalWeight = instances.reduce((sum, i) => sum + i.weight, 0);
    let random = Math.random() * totalWeight;
    for (const instance of instances) {
      random -= instance.weight;
      if (random <= 0) return instance.endpoint;
    }
    return instances[instances.length - 1].endpoint;
  }

  getInstances(modelName: string) {
    return this.instances.get(modelName) || [];
  }
}

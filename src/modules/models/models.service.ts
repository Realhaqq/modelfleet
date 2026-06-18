import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Model, ModelStatus } from '../../database/entities';

@Injectable()
export class ModelsService {
  constructor(
    @InjectRepository(Model)
    private readonly modelRepository: Repository<Model>,
  ) {}

  async findAll() {
    return this.modelRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findById(id: string) {
    const model = await this.modelRepository.findOne({ where: { id } });
    if (!model) throw new NotFoundException('Model not found');
    return model;
  }

  async create(data: Partial<Model>) {
    const model = this.modelRepository.create(data);
    return this.modelRepository.save(model);
  }

  async update(id: string, data: Partial<Model>) {
    await this.findById(id);
    await this.modelRepository.update(id, data);
    return this.findById(id);
  }

  async remove(id: string) {
    const model = await this.findById(id);
    await this.modelRepository.remove(model);
    return { deleted: true };
  }

  async findByType(type: string) {
    return this.modelRepository.find({
      where: { type: type as any, status: ModelStatus.RUNNING },
    });
  }

  async findByStatus(status: ModelStatus) {
    return this.modelRepository.find({ where: { status } });
  }
}

import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v4 as uuid } from 'uuid';
import { User } from '../../database/entities';
import { ApiKey } from '../../database/entities';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(ApiKey)
    private readonly apiKeyRepository: Repository<ApiKey>,
    private readonly jwtService: JwtService,
  ) {}

  async register(email: string, name: string, password: string) {
    const existing = await this.userRepository.findOne({ where: { email } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = this.userRepository.create({ email, name, password: hashed });
    await this.userRepository.save(user);
    const token = this.jwtService.sign({ sub: user.id, email: user.email });
    return { user: { id: user.id, email: user.email, name: user.name }, token };
  }

  async login(email: string, password: string) {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const token = this.jwtService.sign({ sub: user.id, email: user.email });
    return { user: { id: user.id, email: user.email, name: user.name }, token };
  }

  async createApiKey(userId: string) {
    const key = `mf_${uuid().replace(/-/g, '')}`;
    const apiKey = this.apiKeyRepository.create({ userId, key });
    await this.apiKeyRepository.save(apiKey);
    return { id: apiKey.id, key: apiKey.key, createdAt: apiKey.createdAt };
  }

  async listApiKeys(userId: string) {
    return this.apiKeyRepository.find({
      where: { userId },
    });
  }

  async validateApiKey(key: string) {
    const apiKey = await this.apiKeyRepository.findOne({
      where: { key },
      relations: { user: true },
    });
    if (!apiKey) return null;
    return apiKey.user;
  }
}

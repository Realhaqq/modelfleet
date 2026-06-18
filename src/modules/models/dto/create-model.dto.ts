import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ModelType } from '../../../database/entities';

export class CreateModelDto {
  @ApiProperty({ example: 'qwen3-8b', description: 'Model name' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'self-hosted', description: 'Model provider' })
  @IsString()
  provider: string;

  @ApiPropertyOptional({ enum: ModelType, default: ModelType.CHAT })
  @IsOptional()
  @IsEnum(ModelType)
  type?: ModelType;

  @ApiPropertyOptional({ example: 'Qwen/Qwen3-8B', description: 'Hugging Face model ID' })
  @IsOptional()
  @IsString()
  huggingFaceId?: string;
}

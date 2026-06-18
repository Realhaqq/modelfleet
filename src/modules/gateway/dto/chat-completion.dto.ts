import { IsArray, IsString, IsOptional, IsBoolean, IsNumber, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class MessageDto {
  @ApiProperty({ example: 'user', description: 'Message role (user/assistant/system)' })
  @IsString()
  role: string;

  @ApiProperty({ example: 'Hello!', description: 'Message content' })
  @IsString()
  content: string;
}

export class ChatCompletionDto {
  @ApiProperty({ type: [MessageDto], description: 'Array of chat messages' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MessageDto)
  messages: MessageDto[];

  @ApiPropertyOptional({ example: 'qwen3-8b', description: 'Model to use (auto-selected if omitted)' })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiPropertyOptional({ default: false, description: 'Enable streaming' })
  @IsOptional()
  @IsBoolean()
  stream?: boolean;

  @ApiPropertyOptional({ default: 0.7, example: 0.7, description: 'Sampling temperature' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  temperature?: number;

  @ApiPropertyOptional({ default: 2048, example: 2048, description: 'Maximum tokens to generate' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  max_tokens?: number;
}

import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'user@modelfleet.ai', description: 'User email' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'John Doe', description: 'User display name' })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({ example: 'securePass123', description: 'User password', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;
}

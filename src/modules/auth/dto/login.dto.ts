import { IsEmail, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'user@modelfleet.ai', description: 'User email' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'securePass123', description: 'User password' })
  @IsString()
  password: string;
}

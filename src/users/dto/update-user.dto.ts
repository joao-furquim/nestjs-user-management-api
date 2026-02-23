import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Length, Matches } from 'class-validator';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'User test', maxLength: 30 })
  @IsOptional()
  @IsString()
  @Length(1, 30)
  fullName?: string;

  @ApiPropertyOptional({ example: 'user@email.com', maxLength: 40 })
  @IsOptional()
  @IsEmail()
  @Length(1, 40)
  email?: string;

  @ApiPropertyOptional({ example: '202400123', minLength: 4, maxLength: 10 })
  @IsOptional()
  @IsString()
  @Length(4, 10)
  registration?: string;

  @ApiPropertyOptional({
    example: 'P@ssword123',
    description: 'Optional in the update. If sent, requires confirmPassword.',
    minLength: 8,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,100}$/, {
    message: 'The password must include lowercase, uppercase, a number, and one special character.',
  })
  password?: string;

  @ApiPropertyOptional({
    example: 'P@ssword123',
    description: 'Required when password is sent.',
    minLength: 8,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,100}$/, {
    message: 'The password must include lowercase, uppercase, a number, and one special character.',
  })
  confirmPassword?: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, IsOptional, Length, Matches } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'User test' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 30)
  fullName: string;

  @ApiProperty({ example: 'user@email.com' })
  @IsEmail()
  @Length(1, 40)
  email: string;

  @ApiProperty({ example: '202400123' })
  @IsString()
  @IsOptional()
  @Length(4, 10)
  registration: string;

  @ApiProperty({ example: 'P@ssword123' })
  @IsString()
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,100}$/, {
    message: 'The password must include lowercase, uppercase, a number, and one special character.',
  })
  password: string;

  @ApiProperty({ example: 'P@ssword123' })
  @IsString()
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,100}$/, {
    message:
      'The confirm password must include lowercase, uppercase, a number, and one special character.',
  })
  confirmPassword: string;
}

import { ApiProperty } from '@nestjs/swagger';

export default class UserResponseDto {
  @ApiProperty({ example: '65d0b25d-48a4-4ac9-b0a9-d3f009f77299' })
  id: string;

  @ApiProperty({ example: 'user test' })
  fullName: string;

  @ApiProperty({ example: 'user@email.com' })
  email: string;

  @ApiProperty({ example: '202400123', nullable: true, required: false })
  registration?: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

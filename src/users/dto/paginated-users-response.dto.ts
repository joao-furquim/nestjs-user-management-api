import { ApiProperty } from '@nestjs/swagger';
import UserResponseDto from './user-response.dto';

export default class PaginatedUsersResponseDto {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  perPage: number;

  @ApiProperty({ example: 57 })
  totalItems: number;

  @ApiProperty({ example: 6 })
  totalPages: number;

  @ApiProperty({ type: [UserResponseDto] })
  items: UserResponseDto[];
}

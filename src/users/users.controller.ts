import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import UserResponseDto from './dto/user-response.dto';
import { ParseUUIDPipe } from '@nestjs/common';
import { ApiCreatedResponse } from '@nestjs/swagger';
import { Query } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import { ListUsersQueryDto } from './dto/list-users.query.dto';
import PaginatedUsersResponseDto from './dto/paginated-users-response.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiCreatedResponse({ type: UserResponseDto })
  @HttpCode(201)
  @Post()
  async create(@Body() user: CreateUserDto) {
    return this.usersService.create(user);
  }

  @ApiOkResponse({ type: PaginatedUsersResponseDto })
  @HttpCode(200)
  @Get()
  findAll(@Query() query: ListUsersQueryDto) {
    return this.usersService.findAll(query);
  }

  @ApiOkResponse({ type: UserResponseDto })
  @HttpCode(200)
  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.usersService.findOne(id);
  }

  @ApiOkResponse({ type: UserResponseDto })
  @HttpCode(200)
  @Patch(':id')
  async update(@Param('id', new ParseUUIDPipe()) id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.usersService.remove(id);
  }
}

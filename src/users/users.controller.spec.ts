import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ListUsersQueryDto } from './dto/list-users.query.dto';
import PaginatedUsersResponseDto from './dto/paginated-users-response.dto';

type UserResponse = {
  id: string;
  fullName: string;
  email: string;
  registration: string | null;
  createdAt: Date;
  updatedAt: Date;
};

describe('UsersController', () => {
  let controller: UsersController;

  const usersServiceMock: jest.Mocked<UsersService> = {
    create: jest.fn<Promise<UserResponse>, [CreateUserDto]>(),
    findAll: jest.fn<Promise<PaginatedUsersResponseDto>, [ListUsersQueryDto]>(),
    findOne: jest.fn<Promise<UserResponse>, [string]>(),
    update: jest.fn<Promise<UserResponse>, [string, UpdateUserDto]>(),
    remove: jest.fn<Promise<void>, [string]>(),
  } as unknown as jest.Mocked<UsersService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: usersServiceMock,
        },
      ],
    }).compile();

    controller = module.get(UsersController);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('create should call service.create', async () => {
    const dto: CreateUserDto = {
      fullName: 'John',
      email: 'john@mail.com',
      password: 'Aa123456',
      confirmPassword: 'Aa123456',
    };

    const response: UserResponse = {
      id: 'uuid',
      fullName: 'John',
      email: 'john@mail.com',
      registration: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    usersServiceMock.create.mockResolvedValue(response);

    const result = await controller.create(dto);

    expect(usersServiceMock.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual(response);
  });

  it('findAll should call service.findAll', async () => {
    const query: ListUsersQueryDto = { page: 1, perPage: 10 };

    const response: PaginatedUsersResponseDto = {
      items: [],
      page: 1,
      perPage: 10,
      totalItems: 0,
      totalPages: 1,
    };

    usersServiceMock.findAll.mockResolvedValue(response);

    const result = await controller.findAll(query);

    expect(usersServiceMock.findAll).toHaveBeenCalledWith(query);
    expect(result).toEqual(response);
  });

  it('findOne should call service.findOne', async () => {
    const response: UserResponse = {
      id: 'uuid',
      fullName: 'John',
      email: 'john@mail.com',
      registration: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    usersServiceMock.findOne.mockResolvedValue(response);

    const result = await controller.findOne('uuid');

    expect(usersServiceMock.findOne).toHaveBeenCalledWith('uuid');
    expect(result).toEqual(response);
  });

  it('remove should call service.remove', async () => {
    usersServiceMock.remove.mockResolvedValue();

    await controller.remove('uuid');

    expect(usersServiceMock.remove).toHaveBeenCalledWith('uuid');
  });
});

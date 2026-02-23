jest.mock('bcrypt', () => ({
  // tipa o mock para não virar "never"
  hash: jest.fn<Promise<string>, [string, number]>(),
}));

import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { UsersService } from './users.service';
import { UsersRepository } from './users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { ListUsersQueryDto } from './dto/list-users.query.dto';
import PaginatedUsersResponseDto from './dto/paginated-users-response.dto';
import { UpdateUserDto } from './dto/update-user.dto';

type UserSelected = {
  id: string;
  fullName: string;
  email: string;
  registration: string | null;
  createdAt: Date;
  updatedAt: Date;
};

describe('UsersService', () => {
  let service: UsersService;
  let repository: jest.Mocked<UsersRepository>;

  const mockUser: UserSelected = {
    id: 'uuid',
    fullName: 'John',
    email: 'john@mail.com',
    registration: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const bcryptHashMock = bcrypt.hash as jest.MockedFunction<typeof bcrypt.hash>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: UsersRepository,
          useValue: {
            createUserWithCredential: jest.fn(),
            findPaginated: jest.fn(),
            verifyExists: jest.fn(),
            upsertCredential: jest.fn(),
            updateUser: jest.fn(),
            deleteUser: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(UsersService);
    repository = module.get(UsersRepository);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it("throws if passwords don't match", async () => {
      const dto: CreateUserDto = {
        fullName: 'John',
        email: 'john@mail.com',
        password: 'Aa123456',
        confirmPassword: 'Different123',
        // ✅ não enviar null; se opcional, pode omitir
      };

      await expect(service.create(dto)).rejects.toBeInstanceOf(BadRequestException);

      expect(repository.createUserWithCredential).not.toHaveBeenCalled();
      expect(bcryptHashMock).not.toHaveBeenCalled();
    });

    it('hashes password and calls repository', async () => {
      const dto: CreateUserDto = {
        fullName: 'John',
        email: 'john@mail.com',
        password: 'Aa123456',
        confirmPassword: 'Aa123456',
      };

      bcryptHashMock.mockResolvedValue('HASHED');
      repository.createUserWithCredential.mockResolvedValue(mockUser);

      const result = await service.create(dto);

      expect(bcryptHashMock).toHaveBeenCalledWith('Aa123456', 10);
      expect(repository.createUserWithCredential).toHaveBeenCalledWith({
        fullName: 'John',
        email: 'john@mail.com',
        registration: dto.registration ?? undefined,
        hashedPassword: 'HASHED',
      });

      expect(result).toEqual(mockUser);
    });
  });

  describe('findAll', () => {
    it('returns pagination envelope correctly', async () => {
      repository.findPaginated.mockResolvedValue({
        totalItems: 21,
        items: [],
      });

      const query: ListUsersQueryDto = { page: 2, perPage: 10 };

      const result: PaginatedUsersResponseDto = await service.findAll(query);

      expect(repository.findPaginated).toHaveBeenCalledWith(2, 10);
      expect(result.totalPages).toBe(3);
      expect(result.totalItems).toBe(21);
      expect(result.items).toEqual([]);
    });

    it('calculates totalPages as 1 when totalItems is 0', async () => {
      repository.findPaginated.mockResolvedValue({
        totalItems: 0,
        items: [],
      });

      const query: ListUsersQueryDto = { page: 1, perPage: 10 };

      const result = await service.findAll(query);

      expect(result.totalPages).toBe(1);
      expect(result.totalItems).toBe(0);
    });
  });

  describe('update', () => {
    const userId = 'uuid';

    beforeEach(() => {
      repository.verifyExists.mockResolvedValue(mockUser);
    });

    it('throws if body is empty (all fields undefined)', async () => {
      const dto: UpdateUserDto = {};

      await expect(service.update(userId, dto)).rejects.toBeInstanceOf(BadRequestException);

      expect(repository.verifyExists).not.toHaveBeenCalled();
    });

    it('throws if password provided without confirmPassword', async () => {
      const dto: UpdateUserDto = {
        password: 'Aa123456',
      };

      await expect(service.update(userId, dto)).rejects.toBeInstanceOf(BadRequestException);

      expect(repository.upsertCredential).not.toHaveBeenCalled();
    });

    it('throws if confirmPassword provided without password', async () => {
      const dto: UpdateUserDto = {
        confirmPassword: 'Aa123456',
      };

      await expect(service.update(userId, dto)).rejects.toBeInstanceOf(BadRequestException);

      expect(repository.upsertCredential).not.toHaveBeenCalled();
    });

    it("throws if passwords don't match", async () => {
      const dto: UpdateUserDto = {
        password: 'Aa123456',
        confirmPassword: 'Different123',
      };

      await expect(service.update(userId, dto)).rejects.toBeInstanceOf(BadRequestException);

      expect(repository.upsertCredential).not.toHaveBeenCalled();
    });

    it('updates only password when provided and returns current user', async () => {
      const dto: UpdateUserDto = {
        password: 'Aa123456',
        confirmPassword: 'Aa123456',
      };

      bcryptHashMock.mockResolvedValue('HASHED');
      repository.upsertCredential.mockResolvedValue(undefined);
      repository.verifyExists.mockResolvedValue(mockUser);

      const result = await service.update(userId, dto);

      expect(repository.verifyExists).toHaveBeenCalledWith(userId);
      expect(bcryptHashMock).toHaveBeenCalledWith('Aa123456', 10);
      expect(repository.upsertCredential).toHaveBeenCalledWith(userId, 'HASHED');

      // como não tem campos de usuário, ele retorna verifyExists
      expect(result).toEqual(mockUser);
      expect(repository.updateUser).not.toHaveBeenCalled();
    });

    it('updates user fields when provided', async () => {
      const dto: UpdateUserDto = {
        fullName: 'New Name',
        email: 'new@mail.com',
      };

      const updatedUser = { ...mockUser, fullName: 'New Name', email: 'new@mail.com' };
      repository.updateUser.mockResolvedValue(updatedUser);

      const result = await service.update(userId, dto);

      expect(repository.verifyExists).toHaveBeenCalledWith(userId);
      expect(repository.updateUser).toHaveBeenCalledWith(
        userId,
        expect.objectContaining({
          fullName: 'New Name',
          email: 'new@mail.com',
        }),
      );
      expect(result).toEqual(updatedUser);
    });
  });

  describe('findOne', () => {
    it('returns user from repository', async () => {
      repository.verifyExists.mockResolvedValue(mockUser);

      const result = await service.findOne('uuid');

      expect(repository.verifyExists).toHaveBeenCalledWith('uuid');
      expect(result).toEqual(mockUser);
    });
  });

  describe('remove', () => {
    it('verifies and deletes user', async () => {
      repository.verifyExists.mockResolvedValue(mockUser);
      repository.deleteUser.mockResolvedValue(undefined);

      await service.remove('uuid');

      expect(repository.verifyExists).toHaveBeenCalledWith('uuid');
      expect(repository.deleteUser).toHaveBeenCalledWith('uuid');
    });
  });
});

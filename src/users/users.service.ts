import { BadRequestException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ListUsersQueryDto } from './dto/list-users.query.dto';
import { UsersRepository } from './users.repository';
import PaginatedUsersResponseDto from './dto/paginated-users-response.dto';
import { Prisma } from '@prisma/client';

/**
 * UsersService
 *
 * Service responsible for user management operations:
 * - Create users with separated credentials (UserCredential table)
 * - Retrieve users (single and paginated)
 * - Update user fields (partial update) and optionally update password
 * - Delete users
 *
 * Business rules:
 * - During creation, password and confirmPassword must match.
 * - During update, password is only changed when both password and confirmPassword are provided.
 * - Update request body cannot be empty.
 *
 * Notes:
 * - Passwords are stored as bcrypt hashes. Plain-text passwords are never returned.
 * - Uniqueness conflicts (email/registration) are handled at repository level via Prisma errors.
 */
@Injectable()
export class UsersService {
  constructor(private readonly repository: UsersRepository) {}

  /**
   * Creates a new user and its associated credentials record.
   *
   * @param dto - User creation payload (fullName, email, optional registration, password + confirmPassword).
   * @returns The created user (without credential fields).
   *
   * @throws BadRequestException - If password and confirmPassword do not match.
   * @throws ConflictException - If email or registration already exists (thrown in repository).
   */
  async create(dto: CreateUserDto) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException("passwords don't match");
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    return this.repository.createUserWithCredential({
      fullName: dto.fullName,
      email: dto.email,
      registration: dto.registration,
      hashedPassword,
    });
  }

  /**
   * Retrieves users with pagination metadata.
   *
   * @param query - Pagination parameters.
   * @param query.page - Page number (starts at 1).
   * @param query.perPage - Number of items per page.
   * @returns Paginated response containing items plus pagination metadata.
   */
  async findAll(query: ListUsersQueryDto): Promise<PaginatedUsersResponseDto> {
    const page = query.page ?? 1;
    const perPage = query.perPage ?? 10;

    const { totalItems, items } = await this.repository.findPaginated(page, perPage);
    const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

    return {
      items,
      page,
      perPage,
      totalItems,
      totalPages,
    };
  }

  /**
   * Retrieves users with pagination metadata.
   *
   * @param query - Pagination parameters.
   * @param query.page - Page number (starts at 1).
   * @param query.perPage - Number of items per page.
   * @returns Paginated response containing items plus pagination metadata.
   */
  async findOne(id: string) {
    return this.repository.verifyExists(id);
  }

  /**
   * Updates user information.
   *
   * - Partial updates are supported (PATCH semantics).
   * - Password update is optional:
   *   - If password/confirmPassword are not provided, credentials remain unchanged.
   *   - If either password or confirmPassword is provided, both must be present and match.
   *
   * @param id - User identifier (UUID).
   * @param dto - Fields to update.
   * @returns Updated user data (or current user if only password was updated).
   *
   * @throws BadRequestException - If request body is empty.
   * @throws BadRequestException - If password/confirmPassword rules are violated.
   * @throws NotFoundException - If user does not exist (thrown in repository).
   * @throws ConflictException - If email or registration already exists (thrown in repository).
   */
  async update(id: string, dto: UpdateUserDto) {
    const hasAnyValue = Object.values(dto).some((v) => v !== undefined);
    if (!hasAnyValue) {
      throw new BadRequestException('Body cannot be empty.');
    }

    await this.repository.verifyExists(id);

    if (dto.password !== undefined || dto.confirmPassword !== undefined) {
      if (!dto.password || !dto.confirmPassword) {
        throw new BadRequestException('Password and confirmPassword were not sent.');
      }

      if (dto.password !== dto.confirmPassword) {
        throw new BadRequestException("passwords don't match");
      }

      const hashedPassword = await bcrypt.hash(dto.password, 10);
      await this.repository.upsertCredential(id, hashedPassword);
    }

    const updateData: Prisma.UserUpdateInput = {};

    if (dto.fullName !== undefined) updateData.fullName = dto.fullName;
    if (dto.email !== undefined) updateData.email = dto.email;
    if (dto.registration !== undefined) updateData.registration = dto.registration;

    if (Object.keys(updateData).length === 0) {
      return this.repository.verifyExists(id);
    }

    return this.repository.updateUser(id, updateData);
  }

  /**
   * Deletes a user by id.
   *
   * @param id - User identifier (UUID).
   * @returns void (Controller may return 204 No Content).
   *
   * @throws NotFoundException - If user does not exist (thrown in repository).
   */
  async remove(id: string) {
    await this.repository.verifyExists(id);
    await this.repository.deleteUser(id);
  }
}

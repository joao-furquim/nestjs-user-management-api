import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

type UserSelect = {
  id: true;
  fullName: true;
  email: true;
  registration: true;
  createdAt: true;
  updatedAt: true;
};

const userSelect: UserSelect = {
  id: true,
  fullName: true,
  email: true,
  registration: true,
  createdAt: true,
  updatedAt: true,
};

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  private mapPrismaError(err: unknown): never {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') {
        throw new ConflictException('Email or registration number already registered.');
      }
    }
    throw err;
  }

  async createUserWithCredential(input: {
    fullName: string;
    email: string;
    registration?: string;
    hashedPassword: string;
  }) {
    try {
      return await this.prisma.user.create({
        data: {
          fullName: input.fullName,
          email: input.email,
          registration: input.registration,
          credential: {
            create: { password: input.hashedPassword },
          },
        },
        select: userSelect,
      });
    } catch (err: any) {
      this.mapPrismaError(err);
    }
  }

  async findAll() {
    return this.prisma.user.findMany({
      select: userSelect,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });
  }

  async findPaginated(page: number, perPage: number) {
    const skip = (page - 1) * perPage;

    const [totalItems, items] = await this.prisma.$transaction([
      this.prisma.user.count(),
      this.prisma.user.findMany({
        select: {
          id: true,
          fullName: true,
          email: true,
          registration: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: perPage,
      }),
    ]);

    return { totalItems, items };
  }

  async verifyExists(id: string) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateUser(id: string, data: Prisma.UserUpdateInput) {
    try {
      return await this.prisma.user.update({
        where: { id },
        data,
        select: userSelect,
      });
    } catch (err: any) {
      this.mapPrismaError(err);
    }
  }

  async upsertCredential(userId: string, hashedPassword: string) {
    return this.prisma.userCredential.upsert({
      where: { userId },
      update: { password: hashedPassword },
      create: { userId, password: hashedPassword },
      select: { userId: true },
    });
  }

  async deleteUser(id: string) {
    await this.prisma.user.delete({ where: { id } });
  }
}

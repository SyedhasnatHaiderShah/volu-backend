import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service';

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<any | null> {
    return this.prisma.client.user.findUnique({ where: { id } });
  }

  async findByPhone(phone: string): Promise<any | null> {
    return this.prisma.client.user.findUnique({ where: { phone } });
  }

  async findByEmail(email: string): Promise<any | null> {
    return this.prisma.client.user.findUnique({
      where: { email: email.toLowerCase() },
    });
  }

  async create(data: any): Promise<any> {
    return this.prisma.client.user.create({ data });
  }

  async update(id: string, data: any): Promise<any> {
    return this.prisma.client.user.update({ where: { id }, data });
  }
}

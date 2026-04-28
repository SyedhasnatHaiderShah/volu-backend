import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { extendPrismaClient } from './prisma.extension';
@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  public readonly client;
  constructor() {
    const prisma = new PrismaClient();
    this.client = extendPrismaClient(prisma);
  }
  async onModuleInit() {
    await (this.client as any).$connect();
  }
  async onModuleDestroy() {
    await (this.client as any).$disconnect();
  }
}

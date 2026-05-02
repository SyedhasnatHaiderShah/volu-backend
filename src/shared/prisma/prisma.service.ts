import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  public readonly client: any;
  constructor(private readonly config: ConfigService) {
    const { PrismaClient } = require('@prisma/client');
    const { extendPrismaClient } = require('./prisma.extension');
    const prisma = new PrismaClient();
    this.client = extendPrismaClient(prisma);
  }
  async onModuleInit() {
    try {
        await this.client.$connect();
    } catch (e) {
        console.warn('Could not connect to database, skipping onModuleInit');
    }
  }
  async onModuleDestroy() {
    try {
        await this.client.$disconnect();
    } catch (e) {
        // Ignore
    }
  }
}

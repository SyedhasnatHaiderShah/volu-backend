import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditLogger {
  constructor(private readonly prisma: PrismaService) {}

  async record(entry: any, tx?: any) {
    const client = tx || this.prisma.client;
    await (client as any).auditLog.create({ data: entry });
  }
}

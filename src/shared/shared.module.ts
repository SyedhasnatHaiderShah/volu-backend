import { Global, Module } from '@nestjs/common';
import { AuditLogger } from './audit/audit.service';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from './config/config.module';
import { LoggerModule } from './logger/logger.module';
import { OutboxModule } from './outbox/outbox.module';

@Global()
@Module({
  imports: [ConfigModule, PrismaModule, LoggerModule, OutboxModule],
  providers: [AuditLogger],
  exports: [
    AuditLogger,
    ConfigModule,
    PrismaModule,
    LoggerModule,
    OutboxModule,
  ],
})
export class SharedModule {}

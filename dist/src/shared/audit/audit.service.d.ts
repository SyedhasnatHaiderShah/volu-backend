import { PrismaService } from '../prisma/prisma.service';
export declare class AuditLogger {
    private readonly prisma;
    constructor(prisma: PrismaService);
    record(entry: any, tx?: any): Promise<void>;
}

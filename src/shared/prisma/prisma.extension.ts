import { PrismaClient } from '@prisma/client';
import { uuidv7 } from 'uuidv7';
export const extendPrismaClient = (prisma: PrismaClient) => {
  return prisma.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          if (
            ['findFirst', 'findMany', 'count'].includes(operation) &&
            ['User', 'Merchant', 'Deal'].includes(model)
          ) {
            (args as any).where = {
              deletedAt: null,
              ...((args as any).where || {}),
            };
          }
          return query(args);
        },
      },
    },
    model: {
      $allModels: {
        async create(args: any) {
          if (args.data && !args.data.id) {
            args.data.id = uuidv7();
          }
          const modelName = (this as any).name;
          const target = modelName.charAt(0).toLowerCase() + modelName.slice(1);
          return (prisma as any)[target].create(args);
        },
      },
    },
  });
};

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extendPrismaClient = void 0;
const uuidv7_1 = require("uuidv7");
const extendPrismaClient = (prisma) => {
    return prisma.$extends({
        query: {
            $allModels: {
                async $allOperations({ model, operation, args, query }) {
                    if (['findFirst', 'findMany', 'count'].includes(operation) &&
                        ['User', 'Merchant', 'Deal'].includes(model)) {
                        args.where = {
                            deletedAt: null,
                            ...(args.where || {}),
                        };
                    }
                    return query(args);
                },
            },
        },
        model: {
            $allModels: {
                async create(args) {
                    if (args.data && !args.data.id) {
                        args.data.id = (0, uuidv7_1.uuidv7)();
                    }
                    const modelName = this.name;
                    const target = modelName.charAt(0).toLowerCase() + modelName.slice(1);
                    return prisma[target].create(args);
                },
            },
        },
    });
};
exports.extendPrismaClient = extendPrismaClient;
//# sourceMappingURL=prisma.extension.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.envSchema = void 0;
const zod_1 = require("zod");
exports.envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z
        .enum(['development', 'production', 'test', 'staging'])
        .default('development'),
    PORT: zod_1.z.coerce.number().default(3000),
    DATABASE_URL: zod_1.z.string().url().optional(),
    REDIS_URL: zod_1.z.string().url().optional(),
    JWT_PRIVATE_KEY: zod_1.z.string().optional(),
    JWT_PUBLIC_KEY: zod_1.z.string().optional(),
    JWT_ACCESS_TTL_SECONDS: zod_1.z.coerce.number().default(900),
    MEILI_HOST: zod_1.z.string().url().optional(),
    MEILI_MASTER_KEY: zod_1.z.string().optional(),
    STRIPE_SECRET_KEY: zod_1.z.string().optional(),
    STRIPE_WEBHOOK_SECRET: zod_1.z.string().optional(),
    TABBY_SECRET_KEY: zod_1.z.string().optional(),
    TAMARA_TOKEN: zod_1.z.string().optional(),
    UNIFONIC_APP_SID: zod_1.z.string().optional(),
    RESEND_API_KEY: zod_1.z.string().optional(),
    SENTRY_DSN: zod_1.z.string().url().optional(),
});
//# sourceMappingURL=env.schema.js.map
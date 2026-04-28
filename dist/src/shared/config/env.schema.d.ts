import { z } from 'zod';
export declare const envSchema: z.ZodObject<{
    NODE_ENV: z.ZodDefault<z.ZodEnum<{
        development: "development";
        production: "production";
        test: "test";
        staging: "staging";
    }>>;
    PORT: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    DATABASE_URL: z.ZodOptional<z.ZodString>;
    REDIS_URL: z.ZodOptional<z.ZodString>;
    JWT_PRIVATE_KEY: z.ZodOptional<z.ZodString>;
    JWT_PUBLIC_KEY: z.ZodOptional<z.ZodString>;
    JWT_ACCESS_TTL_SECONDS: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    MEILI_HOST: z.ZodOptional<z.ZodString>;
    MEILI_MASTER_KEY: z.ZodOptional<z.ZodString>;
    STRIPE_SECRET_KEY: z.ZodOptional<z.ZodString>;
    STRIPE_WEBHOOK_SECRET: z.ZodOptional<z.ZodString>;
    TABBY_SECRET_KEY: z.ZodOptional<z.ZodString>;
    TAMARA_TOKEN: z.ZodOptional<z.ZodString>;
    UNIFONIC_APP_SID: z.ZodOptional<z.ZodString>;
    RESEND_API_KEY: z.ZodOptional<z.ZodString>;
    SENTRY_DSN: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;

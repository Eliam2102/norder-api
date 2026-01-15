import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const envSchema = z.object({
    DATABASE_URL: z.string(),
    PORT: z.string().transform(Number).default(3000),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    TZ: z.string().default('America/Merida'),
    STRIPE_SECRET_KEY: z.string(),
    STRIPE_WEBHOOK_SECRET: z.string(),
    STRIPE_SUCCESS_URL: z.string().url(),
    STRIPE_CANCEL_URL: z.string().url(),
    N8N_WEBHOOK_URL: z.string().url(),
    // JWT_SECRET: z.string(),
    ALLOWED_ORIGINS: z.string().transform((str) => str.split(',')),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
    console.error('❌ Invalid environment variables:', JSON.stringify(parsedEnv.error.format(), null, 4));
    process.exit(1);
}

export const env = parsedEnv.data;

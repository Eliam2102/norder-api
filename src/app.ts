import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import apiRoutes from './routes';
import webhookRoutes from './routes/webhooks.routes';
import { errorHandler } from './middlewares/error.middleware';
import { env } from './config/env';

import { globalLimiter } from './middlewares/rate-limit.middleware';

const app = express();

// Security / Headers
app.use(helmet());

// CORS
app.use(cors({
    origin: env.ALLOWED_ORIGINS,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));

// Trust Proxy (Required for Rate Limiting behind Load Balancers like Render/Vercel)
app.set('trust proxy', 1);

// Global Rate Limit
app.use(globalLimiter);

// Webhooks Route (Must be before JSON parser if we need raw body)
// We use express.raw for stripe verify
app.use('/webhooks', express.raw({ type: 'application/json' }), (req, res, next) => {
    // preserve raw body for stripe
    // @ts-ignore
    req.rawBody = req.body;
    next();
}, webhookRoutes);

// JSON Parsing for API
app.use(express.json());

// API Routes
app.use('/api', apiRoutes);

// Health Check
app.get('/health', (req: Request, res: Response) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        timezone: env.TZ,
        env: env.NODE_ENV
    });
});

// Error Handling
app.use(errorHandler);

export { app };

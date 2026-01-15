import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Logger } from '../lib/logger';

export class AppError extends Error {
    statusCode: number;

    constructor(message: string, statusCode: number = 500) {
        super(message);
        this.statusCode = statusCode;
        Object.setPrototypeOf(this, AppError.prototype);
    }
}

export const errorHandler = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    if (err instanceof ZodError) {
        Logger.warn(`Validation Error: ${JSON.stringify(err.issues)}`);
        return res.status(400).json({
            status: 'error',
            message: 'Validation failed',
            errors: err.issues,
        });
    }

    // Log only 500 errors as error, others as warn
    if (statusCode >= 500) {
        Logger.error(`Server Error: ${err.stack}`);
    } else {
        Logger.warn(`Client Error: ${err.message}`);
    }

    res.status(statusCode).json({
        status: 'error',
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};

import rateLimit from 'express-rate-limit';

// Global Rate Limit (Public endpoints)
// 100 requests per 15 minutes per IP
export const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
});

// Stricter Rate Limit for User Status Checks (Phone Enumeration Protection)
// 10 requests per hour per IP
export const userStatusLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: { status: 'error', message: 'Too many status checks, please try again later.' }
});

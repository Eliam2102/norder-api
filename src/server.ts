import { app } from './app';
import { env } from './config/env';
import { Logger } from './lib/logger';
import { prisma } from './lib/prisma';
import { startCronJobs } from './jobs/cron';

async function main() {
    try {
        // Check DB Connection
        try {
            await prisma.$connect();
            Logger.info('✅ Database connected');
        } catch (dbErr: any) {
            Logger.warn('⚠️ Database connection failed. Server will start, but DB features will fail.');
            Logger.warn(`DB Error: ${dbErr.message}`);
        }

        // Start Cron Jobs
        startCronJobs();
        Logger.info('✅ Cron jobs started');

        // Start Server
        const port = env.PORT;
        app.listen(port, () => {
            Logger.info(`🚀 Server running on port ${port} in ${env.NODE_ENV} mode`);
        });
    } catch (err: any) {
        Logger.error(`❌ Critical Server Error: ${err.message}`);
        // process.exit(1); // Allow keeping alive for debugging if needed
    }
}

main();

import cron from 'node-cron';
import { prisma } from '../lib/prisma';
import { env } from '../config/env';
import { Logger } from '../lib/logger';
import { addDays, startOfDay, endOfDay, format } from 'date-fns';
import { es } from 'date-fns/locale';
import axios from 'axios';

import { scheduleAutoCancelJob } from '../services/cron.service';

const TIMEZONE = env.TZ; // "America/Merida"

export const startCronJobs = () => {
    Logger.info('Initializing Cron Jobs...');

    // Start Generic Auto-Cancel Job (New Requirement)
    scheduleAutoCancelJob();

    // Start Generic Auto-Cancel Job (New Requirement)
    scheduleAutoCancelJob();

    // LEGACY JOBS COMMENTED OUT DUE TO SCHEMA CHANGES
    /*
    // 1. Reminder 2pm
    cron.schedule('0 14 * * *', async () => {
       ...
    });
    */
};

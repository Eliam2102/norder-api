import cron from 'node-cron';
import { prisma } from '../lib/prisma';
import { Logger } from '../lib/logger';

export const scheduleAutoCancelJob = () => {
    // Run every 30 minutes
    cron.schedule('*/30 * * * *', async () => {
        Logger.info('Running auto-cancellation job...');
        try {
            const now = new Date();
            const expiredAppointments = await prisma.appointment.findMany({
                where: {
                    status: 'PENDING_CONFIRMATION',
                    confirmationDeadline: { lt: now }
                },
                include: { timeSlot: true }
            });

            if (expiredAppointments.length === 0) {
                Logger.info('No expired appointments found.');
                return;
            }

            Logger.info(`Found ${expiredAppointments.length} expired appointments. Cancelling...`);

            for (const apt of expiredAppointments) {
                await prisma.$transaction([
                    prisma.appointment.update({
                        where: { id: apt.id },
                        data: {
                            status: 'CANCELLED',
                            cancellationReason: 'No confirmado antes del deadline',
                            cancelledAt: new Date()
                        }
                    }),
                    prisma.timeSlot.update({
                        where: { id: apt.timeSlotId },
                        data: { status: 'AVAILABLE' }
                    })
                ]);
                Logger.info(`Cancelled appointment ${apt.id} and released slot ${apt.timeSlotId}`);
            }
        } catch (error) {
            Logger.error('Error running auto-cancellation job:', error);
        }
    });
};

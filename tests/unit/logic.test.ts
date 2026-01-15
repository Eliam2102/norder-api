
import { AppointmentService } from '../../src/services/appointment.service';
import { prisma } from '../../src/lib/prisma';
import { addHours, subDays, startOfDay, addDays } from 'date-fns';

// Mock Prisma
jest.mock('../../src/lib/prisma', () => ({
    prisma: {
        appointment: {
            findUnique: jest.fn(),
            update: jest.fn(),
            create: jest.fn(),
        },
        timeSlot: {
            findUnique: jest.fn(),
            update: jest.fn(),
        },
        payment: {
            update: jest.fn(),
        },
        $transaction: jest.fn((callback) => callback(prisma)),
    },
}));

describe('AppointmentService Logic', () => {
    let service: AppointmentService;
    const mockDate = new Date('2026-01-20T10:00:00Z'); // Today
    const scheduledDate = new Date('2026-01-25T09:00:00Z'); // Future

    beforeEach(() => {
        service = new AppointmentService();
        jest.clearAllMocks();
    });

    describe('validateReschedule', () => {
        it('should allow reschedule if count is 0', async () => {
            (prisma.appointment.findUnique as jest.Mock).mockResolvedValue({
                id: '1',
                status: 'CONFIRMED',
                reschedulesCount: 0,
                scheduledAt: scheduledDate,
                payment: { status: 'COMPLETED' }
            });

            const result = await service.validateReschedule('1');
            expect(result.canReschedule).toBe(true);
        });

        it('should block if count is 2', async () => {
            (prisma.appointment.findUnique as jest.Mock).mockResolvedValue({
                id: '1',
                status: 'CONFIRMED',
                reschedulesCount: 2, // Max reached
                scheduledAt: scheduledDate,
                payment: { status: 'COMPLETED' }
            });

            const result = await service.validateReschedule('1');
            expect(result.canReschedule).toBe(false);
            expect(result.reason).toBe('max_reschedules');
        });

        it('should block if less than 6 hours', async () => {
            const soon = addHours(new Date(), 2);
            (prisma.appointment.findUnique as jest.Mock).mockResolvedValue({
                id: '1',
                status: 'CONFIRMED',
                reschedulesCount: 0,
                scheduledAt: soon,
                payment: { status: 'COMPLETED' }
            });

            const result = await service.validateReschedule('1');
            expect(result.canReschedule).toBe(false);
            expect(result.reason).toBe('too_late');
        });
    });

    describe('rescheduleAppointment (3-Strikes)', () => {
        it('should increment count to 1 and keep payment', async () => {
            // Current: 0
            (prisma.appointment.findUnique as jest.Mock).mockResolvedValue({
                id: 'old-apt',
                status: 'CONFIRMED',
                reschedulesCount: 0,
                userId: 'u1',
                paymentId: 'p1',
                scheduledAt: scheduledDate, // > 6h
                serviceType: 'NEW_ONLINE',
                timeSlotId: 'slot-old'
            });

            // New Slot
            (prisma.timeSlot.findUnique as jest.Mock).mockResolvedValue({
                id: 'slot-new',
                status: 'AVAILABLE',
                slotStart: addDays(scheduledDate, 1),
                calendarId: 'cal1'
            });

            // Transaction Mocks
            (prisma.appointment.create as jest.Mock).mockResolvedValue({ id: 'new-apt' });

            const result = await service.rescheduleAppointment('old-apt', 'slot-new');

            expect(result.success).toBe(true);
            expect(result.reschedulesCount).toBe(1);
            expect(result.paymentLost).toBe(false);

            // Verify OLD Cancelled
            expect(prisma.appointment.update).toHaveBeenCalledWith(expect.objectContaining({
                where: { id: 'old-apt' },
                data: expect.objectContaining({ status: 'CANCELLED', reschedulesCount: 1 })
            }));

            // Verify NEW Created
            expect(prisma.appointment.create).toHaveBeenCalled();
        });

        it('should LOSE payment if rescheduling from 2 (becoming 3)', async () => {
            // Current: 2
            (prisma.appointment.findUnique as jest.Mock).mockResolvedValue({
                id: 'old-apt',
                status: 'CONFIRMED',
                reschedulesCount: 2,
                userId: 'u1',
                paymentId: 'p1',
                scheduledAt: scheduledDate,
                serviceType: 'NEW_ONLINE',
                timeSlotId: 'slot-old'
            });

            (prisma.timeSlot.findUnique as jest.Mock).mockResolvedValue({
                id: 'slot-new',
                status: 'AVAILABLE',
                slotStart: addDays(scheduledDate, 1),
                calendarId: 'cal1'
            });

            const result = await service.rescheduleAppointment('old-apt', 'slot-new');

            expect(result.success).toBe(false);
            expect(result.paymentLost).toBe(true);

            // Payment Marked LOST
            expect(prisma.payment.update).toHaveBeenCalledWith(expect.objectContaining({
                where: { id: 'p1' },
                data: { status: 'LOST' }
            }));

            // New Appointment NOT Created (based on service logic return early)
            expect(prisma.appointment.create).not.toHaveBeenCalled();
        });
    });
});

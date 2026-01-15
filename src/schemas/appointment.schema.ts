import { z } from 'zod';

export const ServiceTypeSchema = z.enum([
    'NEW_ONLINE',
    'NEW_PRESENCIAL',
    'FOLLOWUP_ONLINE',
    'FOLLOWUP_PRESENCIAL',
]);

export const CreateBookingSchema = z.object({
    body: z.object({
        phone: z.string().min(10, 'Phone must be at least 10 digits'),
        email: z.string().email(),
        name: z.string().min(2, 'Name is required'),
        serviceType: ServiceTypeSchema,
        slotId: z.string().uuid(),
    }),
});

export const RescheduleSchema = z.object({
    params: z.object({
        id: z.string().uuid()
    }),
    body: z.object({
        phone: z.string().min(10),
        newSlotId: z.string().uuid()
    })
});

export const CancelSchema = z.object({
    params: z.object({
        id: z.string().uuid()
    }),
    body: z.object({
        phone: z.string().min(10)
    })
});

export const ConfirmAppointmentSchema = z.object({
    params: z.object({
        id: z.string().uuid()
    }),
    body: z.object({
        phone: z.string().min(10),
        confirmation: z.enum(['CONFIRMED', 'REJECTED'])
    })
})

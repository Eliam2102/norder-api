import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { addMinutes, format, getDay, isAfter, isBefore, parseISO, setHours, setMinutes, startOfDay, addHours, addWeeks } from 'date-fns';
import { ServiceType } from '@prisma/client';
import { Logger } from '../lib/logger';

export class AvailabilityController {

    async getAvailability(req: Request, res: Response, next: NextFunction) {
        try {
            const { serviceType } = req.params;
            const { date } = req.query; // '2026-01-20'

            if (!date || typeof date !== 'string') {
                return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Date query param required (YYYY-MM-DD)' } });
            }

            // Validations
            const targetDate = parseISO(date);
            const now = new Date();
            const maxDate = addWeeks(now, 8); // Max 8 weeks
            const minTime = addHours(now, 4); // Min 4 hours notice

            // Validate service type
            if (!Object.values(ServiceType).includes(serviceType as ServiceType)) {
                return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid service type' } });
            }

            // 1. Find Calendar
            const calendar = await prisma.calendar.findFirst({
                where: {
                    serviceType: serviceType as ServiceType,
                    isActive: true
                },
                include: { availabilityRules: true }
            });

            if (!calendar) {
                return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Service calendar not found' } });
            }

            // 2. Check Blocked Dates
            const blocked = await prisma.blockedDate.findUnique({
                where: { date: targetDate } // Assumes strict date match usage
                // Ideally check 'contains' calendarId if needed, schema says `calendarIds String[]`.
            });
            // If checking blocked dates logic is strict:
            // The schema has `date DateTime @db.Date`.
            // Prisma mapping might treat `targetDate` (ISO) as matching if date part matches.
            // But let's verify.
            if (blocked && blocked.calendarIds.includes(calendar.id)) {
                return res.json({
                    success: true,
                    data: {
                        date,
                        serviceType,
                        calendarName: calendar.name,
                        availableSlots: [] // Blocked
                    },
                    message: "Date is blocked"
                });
            }

            // 3. Find Rule
            const dayOfWeek = getDay(targetDate);
            const rule = calendar.availabilityRules.find(r => r.dayOfWeek === dayOfWeek);

            if (!rule || !rule.isAvailable) {
                return res.json({
                    success: true,
                    data: {
                        date,
                        serviceType,
                        calendarName: calendar.name,
                        availableSlots: []
                    },
                    message: "No availability rule for this day"
                });
            }

            // 4. Generate Slots
            // rule.startTime is DateTime now.
            const startHour = rule.startTime.getHours();
            const startMin = rule.startTime.getMinutes();
            const endHour = rule.endTime.getHours();
            const endMin = rule.endTime.getMinutes();

            // Construct slots for the Target Date
            // Note: targetDate from parseISO('2026-01-20') is local midnight if no tz?
            // Safer to use strictly local construction
            let currentSlotStart = setMinutes(setHours(targetDate, startHour), startMin);
            const dayEndTime = setMinutes(setHours(targetDate, endHour), endMin);

            const slots = [];

            while (isBefore(currentSlotStart, dayEndTime)) {
                const currentSlotEnd = addMinutes(currentSlotStart, calendar.durationMinutes);
                if (isAfter(currentSlotEnd, dayEndTime)) break;

                slots.push({
                    start: currentSlotStart,
                    end: currentSlotEnd
                });

                currentSlotStart = addMinutes(currentSlotStart, calendar.durationMinutes + calendar.bufferMinutes);
            }

            // 5. DB Verification & Lazy Creation
            const finalSlots = [];

            for (const s of slots) {
                // Determine if slot is valid (min 4 hours from now)
                if (isBefore(s.start, minTime)) {
                    continue;
                }
                if (isAfter(s.start, maxDate)) {
                    continue;
                }

                // Check DB
                let slot = await prisma.timeSlot.findFirst({
                    where: {
                        calendarId: calendar.id,
                        slotStart: s.start
                    }
                });

                // Lazy Create if missing
                if (!slot) {
                    slot = await prisma.timeSlot.create({
                        data: {
                            calendarId: calendar.id,
                            slotStart: s.start,
                            slotEnd: s.end,
                            status: 'AVAILABLE'
                        }
                    });
                }

                if (slot.status === 'AVAILABLE') {
                    finalSlots.push({
                        slotId: slot.id,
                        start: s.start,
                        end: s.end,
                        formattedStart: format(s.start, 'HH:mm'),
                        formattedEnd: format(s.end, 'HH:mm')
                    });
                }
            }

            res.json({
                success: true,
                data: {
                    date,
                    serviceType,
                    calendarName: calendar.name,
                    availableSlots: finalSlots
                },
                message: "Slots retrieved successfully"
            });

        } catch (err) {
            Logger.error('Get availability error', err);
            next(err);
        }
    }
}

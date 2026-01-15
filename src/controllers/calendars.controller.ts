import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { Logger } from '../lib/logger';

export const getCalendars = async (req: Request, res: Response) => {
    try {
        const calendars = await prisma.calendar.findMany({
            where: { isActive: true },
            include: {
                availabilityRules: true
            }
        });

        res.status(200).json({
            success: true,
            data: calendars,
            message: 'Calendarios obtenidos exitosamente'
        });
    } catch (error) {
        Logger.error('Error obtaining calendars:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Error al obtener calendarios'
            }
        });
    }
};

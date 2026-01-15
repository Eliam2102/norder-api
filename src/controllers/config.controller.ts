import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { Logger } from '../lib/logger';

export const getSystemConfig = async (req: Request, res: Response) => {
    try {
        const config = await prisma.systemConfig.findMany();

        // Convert array to object for easier consumption
        const configMap = config.reduce((acc, curr) => {
            acc[curr.key] = curr.value;
            return acc;
        }, {} as Record<string, any>);

        res.status(200).json({
            success: true,
            data: configMap,
            message: 'Configuración del sistema obtenida'
        });
    } catch (error) {
        Logger.error('Error obtaining system config:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Error al obtener configuración'
            }
        });
    }
};

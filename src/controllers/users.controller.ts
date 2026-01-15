import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { Logger } from '../lib/logger';

export const getUserByPhone = async (req: Request, res: Response) => {
    try {
        const { phone } = req.params as { phone: string };
        const user = await prisma.user.findUnique({
            where: { phone }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'NOT_FOUND',
                    message: 'Usuario no encontrado'
                }
            });
        }

        res.status(200).json({
            success: true,
            data: user,
            message: 'Usuario encontrado'
        });
    } catch (error) {
        Logger.error('Error finding user:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Error al buscar usuario'
            }
        });
    }
};

export const createUser = async (req: Request, res: Response) => {
    try {
        const { phone, name, email } = req.body;

        const existingUser = await prisma.user.findUnique({
            where: { phone }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                error: {
                    code: 'CONFLICT',
                    message: 'El usuario ya existe'
                }
            });
        }

        const newUser = await prisma.user.create({
            data: {
                phone,
                name,
                email
            }
        });

        res.status(201).json({
            success: true,
            data: newUser,
            message: 'Usuario creado exitosamente'
        });
    } catch (error) {
        Logger.error('Error creating user:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Error al crear usuario'
            }
        });
    }
};

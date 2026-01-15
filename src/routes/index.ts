import { Router } from 'express';
import availabilityRoutes from './availability.routes';
import appointmentRoutes from './appointments.routes';
import userRoutes from './users.routes';
import calendarRoutes from './calendars.routes';
import configRoutes from './config.routes';

const router = Router();

router.use('/availability', availabilityRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/users', userRoutes);
router.use('/calendars', calendarRoutes);
router.use('/config', configRoutes);

export default router;

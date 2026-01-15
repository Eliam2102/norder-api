import { Router } from 'express';
import { AppointmentController } from '../controllers/appointments.controller';

const router = Router();
const controller = new AppointmentController();

// Create
router.post('/', controller.create.bind(controller));

// Actions
router.get('/:id', controller.getById.bind(controller));
router.patch('/:id/confirm', controller.confirm.bind(controller));
router.patch('/:id/reschedule', controller.reschedule.bind(controller));
router.delete('/:id/cancel', controller.cancel.bind(controller));

export default router;

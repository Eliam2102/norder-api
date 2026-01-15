import { Router } from 'express';
import { AvailabilityController } from '../controllers/availability.controller';

const router = Router();
const controller = new AvailabilityController();

router.get('/:serviceType', controller.getAvailability.bind(controller));

export default router;

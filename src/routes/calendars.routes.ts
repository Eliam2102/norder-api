import { Router } from 'express';
import { getCalendars } from '../controllers/calendars.controller';

const router = Router();

router.get('/', getCalendars);

export default router;

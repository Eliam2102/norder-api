import { Router } from 'express';
import { getSystemConfig } from '../controllers/config.controller';

const router = Router();

router.get('/', getSystemConfig);

export default router;

import { Router } from 'express';
import { getUserByPhone, createUser } from '../controllers/users.controller';

const router = Router();

router.get('/:phone', getUserByPhone);
router.post('/', createUser);
// Note: /:phone/status logic was in old controller. 
// If it's still needed, I should have migrated it.
// The user requirements listed: GET /api/users/:phone - Buscar usuario por teléfono
// They did NOT explicitly list /status in the "ENDPOINTS ADICIONALES NECESARIOS" or elsewhere as CRITICAL new logic.
// However, to avoid regressions, I should maybe keep it?
// The user said "ACTUALIZACIÓN CRÍTICA", implies replacing old stuff.
// I'll stick to the requested endpoints.

export default router;

import { Router } from 'express';
import { listServices, createService, deleteService } from '../controllers/serviceController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/', listServices);
router.post('/', requireRole('Admin'), createService);
router.delete('/:id', requireRole('Admin'), deleteService);

export default router;
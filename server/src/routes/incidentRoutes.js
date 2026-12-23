import { Router } from 'express';
import {
  listIncidents,
  getIncident,
  createIncident,
  updateStatus,
} from '../controllers/incidentController.js';
import { requireAuth } from '../middleware/auth.js';
import { getPostMortem, createPostMortem } from '../controllers/postMortemController.js';

const router = Router();

router.use(requireAuth);
router.get('/', listIncidents);
router.get('/:id', getIncident);
router.post('/', createIncident);
router.patch('/:id/status', updateStatus);
router.get('/:id/postmortem', getPostMortem);
router.post('/:id/postmortem', createPostMortem);
export default router;
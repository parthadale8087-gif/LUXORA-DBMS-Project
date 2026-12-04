import { Router } from 'express';
import {
  getWatches,
  getWatchById,
  createWatch,
  updateWatch,
  deleteWatch,
} from '../controllers/watchController';
import { authenticate, requireRole, optionalAuthenticate } from '../middleware/authMiddleware';
import { validate } from '../middleware/validateMiddleware';
import { watchSchema } from '../validators/watchValidator';

const router = Router();

router.get('/', optionalAuthenticate, getWatches);
router.get('/:id', optionalAuthenticate, getWatchById);
router.post('/', authenticate, requireRole('admin'), validate(watchSchema), createWatch);
router.put('/:id', authenticate, requireRole('admin'), updateWatch);
router.delete('/:id', authenticate, requireRole('admin'), deleteWatch);

export default router;

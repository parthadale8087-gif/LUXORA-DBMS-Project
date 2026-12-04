import { Router } from 'express';
import {
  getServiceHistory,
  createServiceRecord,
} from '../controllers/serviceHistoryController';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticate, requireRole(['admin', 'staff']), getServiceHistory);
router.post('/', authenticate, requireRole(['admin', 'staff']), createServiceRecord);

export default router;

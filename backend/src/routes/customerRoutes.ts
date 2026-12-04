import { Router } from 'express';
import {
  getCustomers,
  getCustomerById,
  updateCustomerStatus,
} from '../controllers/customerController';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticate, requireRole(['admin', 'staff']), getCustomers);
router.get('/:id', authenticate, requireRole(['admin', 'staff']), getCustomerById);
router.put('/:id/status', authenticate, requireRole('admin'), updateCustomerStatus);

export default router;

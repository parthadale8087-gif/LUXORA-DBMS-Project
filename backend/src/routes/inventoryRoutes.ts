import { Router } from 'express';
import {
  getInventory,
  addInventory,
  updateInventory,
  getInventorySummary,
  getInventoryTransactions,
} from '../controllers/inventoryController';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticate, requireRole(['admin', 'staff']), getInventory);
router.post('/', authenticate, requireRole('admin'), addInventory);
router.put('/:id', authenticate, requireRole(['admin', 'staff']), updateInventory);
router.get('/summary', authenticate, requireRole(['admin', 'staff']), getInventorySummary);
router.get('/transactions', authenticate, requireRole(['admin', 'staff']), getInventoryTransactions);

export default router;

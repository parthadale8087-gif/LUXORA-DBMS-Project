import { Router } from 'express';
import {
  simulatePayment,
  getPayments,
  getPaymentById,
} from '../controllers/paymentController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.post('/simulate', authenticate, simulatePayment);
router.get('/', authenticate, getPayments);
router.get('/:id', authenticate, getPaymentById);

export default router;

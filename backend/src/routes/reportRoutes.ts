import { Router } from 'express';
import { getReportData } from '../controllers/reportController';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticate, requireRole('admin'), getReportData);

export default router;

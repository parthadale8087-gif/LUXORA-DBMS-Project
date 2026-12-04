import { Router } from 'express';
import {
  getDashboardMetrics,
  getAnalyticsData,
} from '../controllers/dashboardController';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/metrics', authenticate, requireRole('admin'), getDashboardMetrics);
router.get('/analytics', authenticate, requireRole('admin'), getAnalyticsData);

export default router;

import { Router } from 'express';
import {
  getStaffList,
  createStaffMember,
  getAssignedBookings,
  getAssignedAppointments,
  performHandover,
} from '../controllers/staffController';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticate, requireRole('admin'), getStaffList);
router.post('/', authenticate, requireRole('admin'), createStaffMember);
router.get('/assigned-bookings', authenticate, requireRole(['admin', 'staff']), getAssignedBookings);
router.get('/assigned-appointments', authenticate, requireRole(['admin', 'staff']), getAssignedAppointments);
router.post('/handover', authenticate, requireRole(['admin', 'staff']), performHandover);

export default router;

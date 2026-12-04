import { Router } from 'express';
import {
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  assignStaff,
} from '../controllers/bookingController';
import { authenticate, requireRole } from '../middleware/authMiddleware';
import { validate } from '../middleware/validateMiddleware';
import {
  createBookingSchema,
  updateBookingStatusSchema,
  cancelBookingSchema,
  assignStaffSchema,
} from '../validators/bookingValidator';

const router = Router();

router.post('/', authenticate, validate(createBookingSchema), createBooking);
router.get('/', authenticate, getBookings);
router.get('/:id', authenticate, getBookingById);
router.put('/:id/status', authenticate, requireRole(['admin', 'staff']), validate(updateBookingStatusSchema), updateBookingStatus);
router.post('/:id/cancel', authenticate, validate(cancelBookingSchema), cancelBooking);
router.put('/:id/assign-staff', authenticate, requireRole(['admin', 'staff']), validate(assignStaffSchema), assignStaff);

export default router;

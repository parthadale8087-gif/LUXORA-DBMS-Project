import { Router } from 'express';
import {
  createAppointment,
  getAppointments,
  updateAppointment,
  deleteAppointment,
} from '../controllers/appointmentController';
import { authenticate } from '../middleware/authMiddleware';
import { validate } from '../middleware/validateMiddleware';
import {
  createAppointmentSchema,
  updateAppointmentSchema,
} from '../validators/appointmentValidator';

const router = Router();

router.post('/', authenticate, validate(createAppointmentSchema), createAppointment);
router.get('/', authenticate, getAppointments);
router.put('/:id', authenticate, validate(updateAppointmentSchema), updateAppointment);
router.delete('/:id', authenticate, deleteAppointment);

export default router;

import { z } from 'zod';

export const createAppointmentSchema = z.object({
  boutiqueId: z.number().int().positive('Boutique is required'),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Valid date in YYYY-MM-DD required'),
  appointmentTime: z.string().min(4, 'Time is required'),
  durationMinutes: z.number().int().positive().optional().default(60),
  guestCount: z.number().int().min(1).max(5).optional().default(1),
  notes: z.string().optional(),
});

export const updateAppointmentSchema = z.object({
  status: z.enum(['scheduled', 'confirmed', 'completed', 'cancelled', 'rescheduled']).optional(),
  staffId: z.number().int().optional().nullable(),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  appointmentTime: z.string().optional(),
  notes: z.string().optional(),
});

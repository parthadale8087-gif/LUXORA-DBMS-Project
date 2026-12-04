import { z } from 'zod';

export const createBookingSchema = z.object({
  watchId: z.number().int().positive('Watch ID is required'),
  boutiqueId: z.number().int().positive('Boutique ID is required'),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Valid date in YYYY-MM-DD required'),
  preferredTime: z.string().min(4, 'Valid time required'),
  bookingType: z.enum(['reservation', 'viewing', 'inquiry']).default('reservation'),
  specialInstructions: z.string().optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'rejected', 'cancelled', 'completed']),
  inventoryId: z.number().int().optional().nullable(),
  assignedStaffId: z.number().int().optional().nullable(),
  comment: z.string().optional(),
  cancellationReason: z.string().optional(),
});

export const cancelBookingSchema = z.object({
  reason: z.string().min(3, 'Cancellation reason is required'),
});

export const assignStaffSchema = z.object({
  staffId: z.number().int().positive('Staff ID is required'),
});

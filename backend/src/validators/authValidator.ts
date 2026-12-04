import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Valid email address required'),
  phone: z.string().min(7, 'Valid contact number required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  address: z.string().min(5, 'Delivery/residential address required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State/Province is required'),
  pinCode: z.string().min(3, 'Postal/ZIP code is required'),
  preferredBoutiqueId: z.number().int().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Valid email address required'),
  password: z.string().min(1, 'Password is required'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().min(7).optional(),
  address: z.string().min(5).optional(),
  city: z.string().min(2).optional(),
  state: z.string().min(2).optional(),
  pinCode: z.string().min(3).optional(),
  preferredBoutiqueId: z.number().int().nullable().optional(),
  avatarUrl: z.string().url().nullable().optional(),
});

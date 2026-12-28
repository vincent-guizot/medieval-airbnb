import { z } from 'zod';

export const checkoutFormSchema = z.object({
  guestName: z.string().trim().min(1, 'Guest name is required').max(60),
  guestEmail: z.string().trim().email('Valid email is required'),
  specialRequest: z.string().trim().max(500).optional().default(''),
  paymentMethod: z.enum(['Card', 'Bank transfer', 'Digital wallet', 'QRIS']).default('Card'),
});

export const profileFormSchema = z.object({
  name: z.string().trim().min(1, 'Full name is required').max(60),
  location: z.string().trim().max(90).optional().default(''),
  preference: z.string().trim().max(120).optional().default(''),
  bio: z.string().trim().max(400).optional().default(''),
});

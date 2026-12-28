import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination/pagination.js';

export const listBookingsQuerySchema = paginationQuerySchema.extend({
  scope: z.enum(['personal', 'hosting', 'admin']).optional().default('personal'),
  status: z.string().trim().max(24).optional().default(''),
  propertyId: z.string().trim().max(120).optional().default(''),
  from: z.string().trim().optional().default(''),
  to: z.string().trim().optional().default(''),
});

export const bookingParamsSchema = z.object({
  id: z.string().trim().min(1).max(120),
});

export const createBookingBodySchema = z.object({
  propertyId: z.string().trim().min(1, 'Property is required'),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid check-in date'),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid check-out date'),
  guests: z.coerce.number().int().min(1).max(32),
  roomIndex: z.coerce.number().int().min(0).max(10).default(0),
  guestName: z.string().trim().min(1, 'Guest name is required').max(60),
  guestEmail: z.string().trim().email('Invalid guest email').max(180),
  specialRequest: z.string().trim().max(500).optional().default(''),
  paymentMethod: z
    .enum(['Card', 'Bank transfer', 'Digital wallet', 'QRIS'])
    .optional()
    .default('Card'),
});

export const updateBookingBodySchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('cancel'),
  }),
  z.object({
    action: z.literal('check-in'),
  }),
  z.object({
    action: z.literal('check-out'),
  }),
  z.object({
    action: z.literal('change-dates'),
    checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid check-in date'),
    checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid check-out date'),
  }),
]);

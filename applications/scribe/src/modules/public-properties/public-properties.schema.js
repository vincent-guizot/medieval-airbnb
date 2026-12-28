import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination/pagination.js';

export const listPublicPropertiesQuerySchema = paginationQuerySchema.extend({
  type: z.string().trim().max(48).optional().default(''),
  place: z.string().trim().max(120).optional().default(''),
  amenity: z.string().trim().max(64).optional().default(''),
  guests: z.coerce.number().int().min(1).max(32).optional(),
  maxPrice: z.coerce.number().int().min(1).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  checkIn: z.string().trim().optional().default(''),
  checkOut: z.string().trim().optional().default(''),
});

export const publicPropertyParamsSchema = z.object({
  id: z.string().trim().min(1).max(120),
});

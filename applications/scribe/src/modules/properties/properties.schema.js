import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination/pagination.js';

export const listPropertiesQuerySchema = paginationQuerySchema.extend({
  status: z.string().trim().max(24).optional().default(''),
  type: z.string().trim().max(48).optional().default(''),
  place: z.string().trim().max(120).optional().default(''),
});

export const propertyParamsSchema = z.object({
  id: z.string().trim().min(1).max(120),
});

export const updatePropertyBodySchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    place: z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().min(1).max(600).optional(),
    roomName: z.string().trim().min(1).max(60).optional(),
    bed: z.string().trim().min(1).max(60).optional(),
    capacity: z.coerce.number().int().min(1).max(32).optional(),
    price: z.coerce.number().int().min(1).optional(),
    status: z.enum(['Active', 'Inactive', 'Draft']).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'At least one field must be provided',
  });

export const updateAvailabilityBodySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid start date'),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid end date'),
  block: z.boolean(),
});

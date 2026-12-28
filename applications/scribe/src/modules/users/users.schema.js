import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination/pagination.js';

export const updateSelfProfileSchema = z
  .object({
    name: z.string().trim().min(1).max(60).optional(),
    location: z.string().trim().max(90).optional(),
    preference: z.string().trim().max(120).optional(),
    bio: z.string().trim().max(400).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'At least one field must be provided',
  });

export const listUsersQuerySchema = paginationQuerySchema.extend({
  role: z.string().trim().max(24).optional().default(''),
  status: z.string().trim().max(24).optional().default(''),
  verification: z.string().trim().max(24).optional().default(''),
});

export const userParamsSchema = z.object({
  id: z.string().trim().uuid('Valid user ID is required'),
});

export const adminUpdateUserSchema = z.object({
  action: z.enum(['verify', 'suspend', 'promote']),
});

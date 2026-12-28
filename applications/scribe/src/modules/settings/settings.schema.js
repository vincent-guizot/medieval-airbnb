import { z } from 'zod';

export const updateSettingsBodySchema = z
  .object({
    name: z.string().trim().min(1).max(60).optional(),
    tagline: z.string().trim().max(120).optional(),
    description: z.string().trim().max(450).optional(),
    timezone: z.enum(['Asia/Jakarta', 'UTC', 'Europe/London']).optional(),
    format: z.enum(['day', 'month', 'iso']).optional(),
    density: z.enum(['comfortable', 'compact']).optional(),
    notifications: z.boolean().optional(),
    resetDefaults: z.boolean().optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'At least one setting field must be provided',
  });

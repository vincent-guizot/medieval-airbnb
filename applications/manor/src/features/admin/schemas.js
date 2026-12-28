import { z } from 'zod';

export const settingsFormSchema = z.object({
  name: z.string().trim().min(1, 'Application name is required').max(60),
  tagline: z.string().trim().max(120).optional().default(''),
  description: z.string().trim().max(450).optional().default(''),
  timezone: z.enum(['Asia/Jakarta', 'UTC', 'Europe/London']).default('Asia/Jakarta'),
  format: z.enum(['day', 'month', 'iso']).default('day'),
  density: z.enum(['comfortable', 'compact']).default('comfortable'),
  notifications: z.boolean().default(true),
});

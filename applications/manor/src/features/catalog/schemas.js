import { z } from 'zod';

export const searchFormSchema = z
  .object({
    q: z.string().trim().max(100).optional().default(''),
    checkIn: z.string().optional().default(''),
    checkOut: z.string().optional().default(''),
    guests: z.coerce.number().int().min(1).max(16).default(2),
  })
  .refine(
    (vals) => {
      if (!vals.checkIn && !vals.checkOut) return true;
      return Boolean(vals.checkIn && vals.checkOut && vals.checkOut > vals.checkIn);
    },
    {
      message: 'Choose both dates with check-out after check-in.',
      path: ['checkOut'],
    },
  );

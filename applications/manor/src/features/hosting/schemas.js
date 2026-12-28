import { z } from 'zod';

export const availabilityFormSchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid start date'),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid end date'),
  block: z.boolean(),
});

export const inviteStaffFormSchema = z.object({
  email: z.string().trim().email('Enter a valid member email address'),
});

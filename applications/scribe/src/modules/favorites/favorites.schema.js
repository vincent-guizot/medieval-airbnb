import { z } from 'zod';

export const createFavoriteBodySchema = z.object({
  propertyId: z.string().trim().min(1, 'Property ID is required'),
});

export const favoriteParamsSchema = z.object({
  propertyId: z.string().trim().min(1, 'Property ID is required'),
});

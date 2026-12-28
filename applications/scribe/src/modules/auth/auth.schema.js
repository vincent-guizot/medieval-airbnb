import { z } from 'zod';

export const registerBodySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60),
  email: z.string().trim().email('Invalid email address').max(180),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const loginBodySchema = z.object({
  email: z.string().trim().email('Invalid email address').max(180),
  password: z.string().min(1, 'Password is required').max(128),
});

export const refreshBodySchema = z.object({
  refreshToken: z.string().trim().min(10, 'Refresh token is required'),
});

export const logoutBodySchema = z.object({
  refreshToken: z.string().trim().optional(),
});

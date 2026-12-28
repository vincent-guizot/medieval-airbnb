import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination/pagination.js';

export const listInvitationsQuerySchema = paginationQuerySchema.extend({
  scope: z.enum(['received', 'property']).optional().default('received'),
  propertyId: z.string().trim().max(120).optional().default(''),
  status: z.string().trim().max(24).optional().default(''),
});

export const createInvitationBodySchema = z.object({
  propertyId: z.string().trim().min(1, 'Property is required'),
  email: z.string().trim().email('Valid member email is required'),
});

export const invitationParamsSchema = z.object({
  id: z.string().trim().uuid('Valid invitation ID is required'),
});

export const respondInvitationBodySchema = z.object({
  status: z.enum(['Accepted', 'Declined']),
});

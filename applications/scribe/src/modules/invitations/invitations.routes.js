import express from 'express';
import { asyncHandler, validate } from '../../common/middlewares/validate.js';
import {
  createInvitationBodySchema,
  invitationParamsSchema,
  listInvitationsQuerySchema,
  respondInvitationBodySchema,
} from './invitations.schema.js';

export function createInvitationsRouter({ controller, auth }) {
  const router = express.Router();

  router.use(auth);
  router.get('/', validate(listInvitationsQuerySchema, 'query'), asyncHandler(controller.list));
  router.post('/', validate(createInvitationBodySchema, 'body'), asyncHandler(controller.create));
  router.patch(
    '/:id',
    validate(invitationParamsSchema, 'params'),
    validate(respondInvitationBodySchema, 'body'),
    asyncHandler(controller.respond),
  );
  router.delete(
    '/:id',
    validate(invitationParamsSchema, 'params'),
    asyncHandler(controller.revoke),
  );

  return router;
}

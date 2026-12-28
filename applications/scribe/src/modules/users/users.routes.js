import express from 'express';
import { asyncHandler, validate } from '../../common/middlewares/validate.js';
import { ROLES } from '../../constants/index.js';
import {
  adminUpdateUserSchema,
  listUsersQuerySchema,
  updateSelfProfileSchema,
  userParamsSchema,
} from './users.schema.js';

export function createUsersRouter({ controller, auth, requireRoles }) {
  const router = express.Router();

  router.use(auth);
  router.patch('/me', validate(updateSelfProfileSchema, 'body'), asyncHandler(controller.updateMe));
  router.get(
    '/',
    requireRoles(ROLES.ADMIN),
    validate(listUsersQuerySchema, 'query'),
    asyncHandler(controller.list),
  );
  router.patch(
    '/:id',
    requireRoles(ROLES.ADMIN),
    validate(userParamsSchema, 'params'),
    validate(adminUpdateUserSchema, 'body'),
    asyncHandler(controller.adminUpdate),
  );

  return router;
}

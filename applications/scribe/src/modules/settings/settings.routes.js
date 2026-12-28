import express from 'express';
import { asyncHandler, validate } from '../../common/middlewares/validate.js';
import { ROLES } from '../../constants/index.js';
import { updateSettingsBodySchema } from './settings.schema.js';

export function createSettingsRouter({ controller, auth, requireRoles }) {
  const router = express.Router();

  router.use(auth, requireRoles(ROLES.ADMIN));
  router.get('/', asyncHandler(controller.get));
  router.patch('/', validate(updateSettingsBodySchema, 'body'), asyncHandler(controller.update));

  return router;
}

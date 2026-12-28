import express from 'express';
import { asyncHandler, validate } from '../../common/middlewares/validate.js';
import {
  loginBodySchema,
  logoutBodySchema,
  refreshBodySchema,
  registerBodySchema,
} from './auth.schema.js';

export function createAuthRouter({ controller, auth }) {
  const router = express.Router();

  router.post('/register', validate(registerBodySchema, 'body'), asyncHandler(controller.register));
  router.post('/login', validate(loginBodySchema, 'body'), asyncHandler(controller.login));
  router.post('/refresh', validate(refreshBodySchema, 'body'), asyncHandler(controller.refresh));
  router.post('/logout', validate(logoutBodySchema, 'body'), asyncHandler(controller.logout));
  router.get('/me', auth, asyncHandler(controller.me));

  return router;
}

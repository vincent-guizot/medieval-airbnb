import express from 'express';
import { asyncHandler, validate } from '../../common/middlewares/validate.js';
import { createFavoriteBodySchema, favoriteParamsSchema } from './favorites.schema.js';

export function createFavoritesRouter({ controller, auth }) {
  const router = express.Router();

  router.use(auth);
  router.get('/', asyncHandler(controller.list));
  router.post('/', validate(createFavoriteBodySchema, 'body'), asyncHandler(controller.create));
  router.delete(
    '/:propertyId',
    validate(favoriteParamsSchema, 'params'),
    asyncHandler(controller.remove),
  );

  return router;
}

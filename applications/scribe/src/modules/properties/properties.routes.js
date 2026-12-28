import express from 'express';
import { asyncHandler, validate } from '../../common/middlewares/validate.js';
import {
  listPropertiesQuerySchema,
  propertyParamsSchema,
  updateAvailabilityBodySchema,
  updatePropertyBodySchema,
} from './properties.schema.js';

export function createPropertiesRouter({ controller, auth }) {
  const router = express.Router();

  router.use(auth);
  router.get('/', validate(listPropertiesQuerySchema, 'query'), asyncHandler(controller.list));
  router.get('/:id', validate(propertyParamsSchema, 'params'), asyncHandler(controller.getOne));
  router.patch(
    '/:id',
    validate(propertyParamsSchema, 'params'),
    validate(updatePropertyBodySchema, 'body'),
    asyncHandler(controller.update),
  );
  router.put(
    '/:id/availability',
    validate(propertyParamsSchema, 'params'),
    validate(updateAvailabilityBodySchema, 'body'),
    asyncHandler(controller.setAvailability),
  );

  return router;
}

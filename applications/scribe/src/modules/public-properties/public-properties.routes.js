import express from 'express';
import { asyncHandler, validate } from '../../common/middlewares/validate.js';
import {
  listPublicPropertiesQuerySchema,
  publicPropertyParamsSchema,
} from './public-properties.schema.js';

export function createPublicPropertiesRouter({ controller }) {
  const router = express.Router();

  router.get('/', validate(listPublicPropertiesQuerySchema, 'query'), asyncHandler(controller.list));
  router.get('/:id', validate(publicPropertyParamsSchema, 'params'), asyncHandler(controller.getOne));

  return router;
}

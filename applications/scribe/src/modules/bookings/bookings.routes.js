import express from 'express';
import { asyncHandler, validate } from '../../common/middlewares/validate.js';
import {
  bookingParamsSchema,
  createBookingBodySchema,
  listBookingsQuerySchema,
  updateBookingBodySchema,
} from './bookings.schema.js';

export function createBookingsRouter({ controller, auth }) {
  const router = express.Router();

  router.use(auth);
  router.get('/', validate(listBookingsQuerySchema, 'query'), asyncHandler(controller.list));
  router.get('/:id', validate(bookingParamsSchema, 'params'), asyncHandler(controller.getOne));
  router.post('/', validate(createBookingBodySchema, 'body'), asyncHandler(controller.create));
  router.patch(
    '/:id',
    validate(bookingParamsSchema, 'params'),
    validate(updateBookingBodySchema, 'body'),
    asyncHandler(controller.update),
  );

  return router;
}

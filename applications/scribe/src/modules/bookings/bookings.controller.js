import { sendCreated, sendPaginated, sendSuccess } from '../../common/contract/response.js';

export function createBookingsController(service) {
  return {
    async list(req, res) {
      const { items, pagination } = await service.listBookings(req.user, req.valid.query);
      return sendPaginated(res, items, pagination);
    },

    async getOne(req, res) {
      const item = await service.getBooking(req.user, req.valid.params.id);
      return sendSuccess(res, item);
    },

    async create(req, res) {
      const item = await service.createBooking(req.user, req.valid.body);
      return sendCreated(res, item, 'Booking confirmed');
    },

    async update(req, res) {
      const item = await service.updateBooking(req.user, req.valid.params.id, req.valid.body);
      return sendSuccess(res, item, 'Booking updated');
    },
  };
}

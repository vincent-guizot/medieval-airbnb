import { sendPaginated, sendSuccess } from '../../common/contract/response.js';

export function createPropertiesController(service) {
  return {
    async list(req, res) {
      const { items, pagination } = await service.listManagedProperties(req.user, req.valid.query);
      return sendPaginated(res, items, pagination);
    },

    async getOne(req, res) {
      const item = await service.getManagedProperty(req.user, req.valid.params.id);
      return sendSuccess(res, item);
    },

    async update(req, res) {
      const item = await service.updateManagedProperty(
        req.user,
        req.valid.params.id,
        req.valid.body,
      );
      return sendSuccess(res, item, 'Property updated');
    },

    async setAvailability(req, res) {
      const item = await service.updatePropertyAvailability(
        req.user,
        req.valid.params.id,
        req.valid.body,
      );
      return sendSuccess(res, item, 'Availability updated');
    },
  };
}

import { sendPaginated, sendSuccess } from '../../common/contract/response.js';

export function createPublicPropertiesController(service) {
  return {
    async list(req, res) {
      const { items, pagination } = await service.listPublicProperties(req.valid.query);
      return sendPaginated(res, items, pagination);
    },

    async getOne(req, res) {
      const item = await service.getPublicProperty(req.valid.params.id);
      return sendSuccess(res, item);
    },
  };
}

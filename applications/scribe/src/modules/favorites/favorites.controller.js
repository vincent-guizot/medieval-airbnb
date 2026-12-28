import { sendCreated, sendDeleted, sendSuccess } from '../../common/contract/response.js';

export function createFavoritesController(service) {
  return {
    async list(req, res) {
      const items = await service.listFavorites(req.user.id);
      return sendSuccess(res, items);
    },

    async create(req, res) {
      const item = await service.addFavorite(req.user.id, req.valid.body.propertyId);
      return sendCreated(res, item, 'Stay saved');
    },

    async remove(req, res) {
      await service.removeFavorite(req.user.id, req.valid.params.propertyId);
      return sendDeleted(res, 'Deleted');
    },
  };
}

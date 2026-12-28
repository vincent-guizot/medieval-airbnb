import { sendPaginated, sendSuccess } from '../../common/contract/response.js';

export function createUsersController(service) {
  return {
    async updateMe(req, res) {
      const user = await service.updateMyProfile(req.user.id, req.valid.body);
      return sendSuccess(res, user, 'Profile updated');
    },

    async list(req, res) {
      const { items, pagination } = await service.listUsers(req.valid.query);
      return sendPaginated(res, items, pagination);
    },

    async adminUpdate(req, res) {
      const user = await service.adminUpdateUser(req.valid.params.id, req.valid.body);
      return sendSuccess(res, user, 'Account updated');
    },
  };
}

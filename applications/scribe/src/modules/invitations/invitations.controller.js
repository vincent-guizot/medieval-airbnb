import {
  sendCreated,
  sendDeleted,
  sendPaginated,
  sendSuccess,
} from '../../common/contract/response.js';

export function createInvitationsController(service) {
  return {
    async list(req, res) {
      const { items, pagination } = await service.listInvitations(req.user, req.valid.query);
      return sendPaginated(res, items, pagination);
    },

    async create(req, res) {
      const item = await service.createInvitation(req.user, req.valid.body);
      return sendCreated(res, item, 'Invitation sent');
    },

    async respond(req, res) {
      const item = await service.respondInvitation(
        req.user,
        req.valid.params.id,
        req.valid.body,
      );
      return sendSuccess(res, item, 'Invitation updated');
    },

    async revoke(req, res) {
      await service.revokeInvitation(req.user, req.valid.params.id);
      return sendDeleted(res, 'Deleted');
    },
  };
}

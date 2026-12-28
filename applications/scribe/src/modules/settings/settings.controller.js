import { sendSuccess } from '../../common/contract/response.js';

export function createSettingsController(service) {
  return {
    async get(req, res) {
      const data = await service.getSettingsAndSummary();
      return sendSuccess(res, data);
    },

    async update(req, res) {
      const settings = await service.updateSettings(req.valid.body);
      return sendSuccess(res, settings, 'Settings updated');
    },
  };
}

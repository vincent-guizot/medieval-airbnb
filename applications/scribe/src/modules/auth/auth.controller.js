import { sendCreated, sendSuccess } from '../../common/contract/response.js';

export function createAuthController(authService) {
  return {
    async register(req, res) {
      const result = await authService.registerUser(req.valid.body);
      return sendCreated(res, result, 'Account registered');
    },

    async login(req, res) {
      const result = await authService.loginUser(req.valid.body);
      return sendSuccess(res, result, 'Signed in');
    },

    async refresh(req, res) {
      const result = await authService.refreshSession(req.valid.body);
      return sendSuccess(res, result, 'Token refreshed');
    },

    async logout(req, res) {
      const result = await authService.logoutSession(req.valid.body || {});
      return sendSuccess(res, result, 'Signed out');
    },

    async me(req, res) {
      const user = await authService.getCurrentUser(req.user.id);
      return sendSuccess(res, user, 'OK');
    },
  };
}

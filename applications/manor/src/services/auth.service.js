import {
  apiClient,
  clearSessionTokens,
  getSessionTokens,
  setSessionTokens,
  unwrapItem,
} from './api.js';

export async function registerAccount(payload) {
  const res = await apiClient.post('/auth/register', payload);
  const data = unwrapItem(res);
  setSessionTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
  return data;
}

export async function loginAccount(payload) {
  const res = await apiClient.post('/auth/login', payload);
  const data = unwrapItem(res);
  setSessionTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
  return data;
}

export async function logoutAccount() {
  const tokens = getSessionTokens();
  try {
    if (tokens?.refreshToken) {
      await apiClient.post('/auth/logout', { refreshToken: tokens.refreshToken });
    }
  } finally {
    clearSessionTokens();
  }
}

export async function fetchCurrentUser() {
  const res = await apiClient.get('/auth/me');
  return unwrapItem(res);
}

export async function updateCurrentProfile(payload) {
  const res = await apiClient.patch('/users/me', payload);
  return unwrapItem(res);
}

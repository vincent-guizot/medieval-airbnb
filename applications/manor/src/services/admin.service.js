import { apiClient, unwrapItem, unwrapList, unwrapPage } from './api.js';

export async function fetchHealth() {
  const res = await apiClient.get('/health');
  return unwrapItem(res);
}

export async function fetchMonitoring() {
  const res = await apiClient.get('/monitoring');
  return unwrapItem(res);
}

export async function fetchActivities() {
  const res = await apiClient.get('/activities');
  return unwrapList(res);
}

export async function fetchAdminUsers(params = {}) {
  const res = await apiClient.get('/users', { params });
  return unwrapPage(res);
}

export async function updateAdminUser(id, action) {
  const res = await apiClient.patch(`/users/${encodeURIComponent(id)}`, { action });
  return unwrapItem(res);
}

export async function fetchAdminSettings() {
  const res = await apiClient.get('/settings');
  return unwrapItem(res);
}

export async function updateAdminSettings(payload) {
  const res = await apiClient.patch('/settings', payload);
  return unwrapItem(res);
}

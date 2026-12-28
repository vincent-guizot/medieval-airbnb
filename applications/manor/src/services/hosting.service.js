import { apiClient, unwrapItem, unwrapPage } from './api.js';

export async function fetchManagedProperties(params = {}) {
  const res = await apiClient.get('/properties', { params });
  return unwrapPage(res);
}

export async function fetchManagedProperty(idOrSlug) {
  const res = await apiClient.get(`/properties/${encodeURIComponent(idOrSlug)}`);
  return unwrapItem(res);
}

export async function updateManagedProperty(idOrSlug, payload) {
  const res = await apiClient.patch(`/properties/${encodeURIComponent(idOrSlug)}`, payload);
  return unwrapItem(res);
}

export async function updatePropertyAvailability(idOrSlug, payload) {
  const res = await apiClient.put(
    `/properties/${encodeURIComponent(idOrSlug)}/availability`,
    payload,
  );
  return unwrapItem(res);
}

export async function fetchInvitations(params = {}) {
  const res = await apiClient.get('/invitations', { params });
  return unwrapPage(res);
}

export async function sendCoHostInvitation(payload) {
  const res = await apiClient.post('/invitations', payload);
  return unwrapItem(res);
}

export async function respondCoHostInvitation(id, status) {
  const res = await apiClient.patch(`/invitations/${encodeURIComponent(id)}`, { status });
  return unwrapItem(res);
}

export async function revokeCoHostInvitation(id) {
  const res = await apiClient.delete(`/invitations/${encodeURIComponent(id)}`);
  return unwrapItem(res);
}

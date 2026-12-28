import { apiClient, unwrapItem, unwrapList, unwrapPage } from './api.js';

export async function fetchPublicProperties(params = {}) {
  const res = await apiClient.get('/public/properties', { params });
  return unwrapPage(res);
}

export async function fetchPublicProperty(idOrSlug) {
  const res = await apiClient.get(`/public/properties/${encodeURIComponent(idOrSlug)}`);
  return unwrapItem(res);
}

export async function fetchFavorites() {
  const res = await apiClient.get('/favorites');
  return unwrapList(res);
}

export async function saveFavorite(propertyId) {
  const res = await apiClient.post('/favorites', { propertyId });
  return unwrapItem(res);
}

export async function deleteFavorite(propertyId) {
  const res = await apiClient.delete(`/favorites/${encodeURIComponent(propertyId)}`);
  return unwrapItem(res);
}

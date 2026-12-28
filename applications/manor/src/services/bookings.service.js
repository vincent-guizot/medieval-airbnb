import { apiClient, unwrapItem, unwrapPage } from './api.js';

export async function fetchBookings(params = {}) {
  const res = await apiClient.get('/bookings', { params });
  return unwrapPage(res);
}

export async function fetchBooking(idOrRef) {
  const res = await apiClient.get(`/bookings/${encodeURIComponent(idOrRef)}`);
  return unwrapItem(res);
}

export async function createBooking(payload) {
  const res = await apiClient.post('/bookings', payload);
  return unwrapItem(res);
}

export async function mutateBooking(idOrRef, payload) {
  const res = await apiClient.patch(`/bookings/${encodeURIComponent(idOrRef)}`, payload);
  return unwrapItem(res);
}

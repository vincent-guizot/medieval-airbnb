'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createBooking,
  fetchBooking,
  fetchBookings,
  mutateBooking,
} from '@/services/bookings.service';
import { fetchInvitations, respondCoHostInvitation } from '@/services/hosting.service';

export function useBookings(params = {}) {
  return useQuery({
    queryKey: ['bookings', params],
    queryFn: () => fetchBookings(params),
  });
}

export function useBooking(idOrRef) {
  return useQuery({
    queryKey: ['booking', idOrRef],
    queryFn: () => fetchBooking(idOrRef),
    enabled: Boolean(idOrRef),
  });
}

export function useCreateBookingMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['public-property'] });
    },
  });
}

export function useBookingActionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ idOrRef, payload }) => mutateBooking(idOrRef, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking'] });
    },
  });
}

export function useMyInvitations(status = '') {
  return useQuery({
    queryKey: ['my-invitations', status],
    queryFn: () => fetchInvitations({ scope: 'received', status }),
  });
}

export function useRespondInvitationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => respondCoHostInvitation(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-invitations'] });
      queryClient.invalidateQueries({ queryKey: ['managed-properties'] });
    },
  });
}

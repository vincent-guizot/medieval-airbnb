'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchInvitations,
  fetchManagedProperties,
  fetchManagedProperty,
  revokeCoHostInvitation,
  sendCoHostInvitation,
  updateManagedProperty,
  updatePropertyAvailability,
} from '@/services/hosting.service';

export function useManagedProperties(params = {}) {
  return useQuery({
    queryKey: ['managed-properties', params],
    queryFn: () => fetchManagedProperties(params),
  });
}

export function useManagedProperty(slug) {
  return useQuery({
    queryKey: ['managed-property', slug],
    queryFn: () => fetchManagedProperty(slug),
    enabled: Boolean(slug),
  });
}

export function useUpdatePropertyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ slug, payload }) => updateManagedProperty(slug, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['managed-properties'] });
      queryClient.invalidateQueries({ queryKey: ['managed-property'] });
      queryClient.invalidateQueries({ queryKey: ['public-properties'] });
      queryClient.invalidateQueries({ queryKey: ['public-property'] });
    },
  });
}

export function usePropertyAvailabilityMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ slug, payload }) => updatePropertyAvailability(slug, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['managed-property'] });
      queryClient.invalidateQueries({ queryKey: ['public-property'] });
    },
  });
}

export function usePropertyStaff(propertyId, enabled = true) {
  return useQuery({
    queryKey: ['property-staff', propertyId],
    queryFn: () => fetchInvitations({ scope: 'property', propertyId }),
    enabled: Boolean(propertyId) && enabled,
  });
}

export function useInviteStaffMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendCoHostInvitation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['property-staff'] });
    },
  });
}

export function useRevokeStaffMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: revokeCoHostInvitation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['property-staff'] });
    },
  });
}

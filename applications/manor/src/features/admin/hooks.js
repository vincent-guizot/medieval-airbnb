'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchActivities,
  fetchAdminSettings,
  fetchAdminUsers,
  fetchHealth,
  fetchMonitoring,
  updateAdminSettings,
  updateAdminUser,
} from '@/services/admin.service';

export function useObservabilityHealth() {
  return useQuery({
    queryKey: ['obs-health'],
    queryFn: fetchHealth,
  });
}

export function useObservabilityMonitoring() {
  return useQuery({
    queryKey: ['obs-monitoring'],
    queryFn: fetchMonitoring,
  });
}

export function useObservabilityActivities() {
  return useQuery({
    queryKey: ['obs-activities'],
    queryFn: fetchActivities,
  });
}

export function useAdminUsers(params = {}) {
  return useQuery({
    queryKey: ['admin-users', params],
    queryFn: () => fetchAdminUsers(params),
  });
}

export function useAdminUserActionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }) => updateAdminUser(id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['obs-activities'] });
    },
  });
}

export function useAdminSettings() {
  return useQuery({
    queryKey: ['admin-settings'],
    queryFn: fetchAdminSettings,
  });
}

export function useUpdateAdminSettingsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateAdminSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
    },
  });
}

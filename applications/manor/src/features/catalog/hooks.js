'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import {
  deleteFavorite,
  fetchFavorites,
  fetchPublicProperties,
  fetchPublicProperty,
  saveFavorite,
} from '@/services/catalog.service';

export function usePublicProperties(params = {}) {
  return useQuery({
    queryKey: ['public-properties', params],
    queryFn: () => fetchPublicProperties(params),
  });
}

export function usePublicProperty(slug) {
  return useQuery({
    queryKey: ['public-property', slug],
    queryFn: () => fetchPublicProperty(slug),
    enabled: Boolean(slug),
  });
}

export function useFavorites() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['favorites'],
    queryFn: fetchFavorites,
    enabled: isAuthenticated,
  });
}

export function useToggleFavoriteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ propertyId, isSaved }) => {
      if (isSaved) return deleteFavorite(propertyId);
      return saveFavorite(propertyId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });
}

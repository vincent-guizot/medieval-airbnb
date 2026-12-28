'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { loginAccount, registerAccount, updateCurrentProfile } from '@/services/auth.service';

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: loginAccount,
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });
}

export function useRegisterMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: registerAccount,
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });
}

export function useUpdateProfileMutation() {
  return useMutation({
    mutationFn: updateCurrentProfile,
  });
}

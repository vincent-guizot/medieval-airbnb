'use client';

import { createContext, useContext } from 'react';

export const AuthContext = createContext({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  refreshUser: async () => null,
  setAuthUser: () => {},
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

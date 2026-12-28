'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthContext } from '@/hooks/useAuth';
import { NoticeContext } from '@/hooks/useNotice';
import { ThemeContext } from '@/hooks/useTheme';
import { createQueryClient } from '@/lib/query-client';
import { clearSessionTokens, getSessionTokens } from '@/services/api';
import { fetchCurrentUser, logoutAccount } from '@/services/auth.service';

function readInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  return window.localStorage.getItem('manor_theme') === 'dark' ? 'dark' : 'light';
}

export function Providers({ children }) {
  const [queryClient] = useState(() => createQueryClient());
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(getSessionTokens()?.accessToken));
  const [theme, setTheme] = useState(readInitialTheme);
  const [notice, setNotice] = useState(null);
  const timerRef = useRef(null);

  const notify = useCallback((message) => {
    setNotice(message);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setNotice(null), 4000);
  }, []);

  const refreshUser = useCallback(async () => {
    const tokens = getSessionTokens();
    if (!tokens?.accessToken) {
      setUser(null);
      setIsLoading(false);
      return null;
    }
    try {
      const current = await fetchCurrentUser();
      setUser(current);
      return current;
    } catch {
      clearSessionTokens();
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    let active = true;
    const tokens = getSessionTokens();
    if (!tokens?.accessToken) {
      return undefined;
    }
    fetchCurrentUser()
      .then((current) => {
        if (active) setUser(current);
      })
      .catch(() => {
        clearSessionTokens();
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('manor_theme', next);
      }
      return next;
    });
  }, []);

  const setAuthUser = useCallback((nextUser) => {
    setUser(nextUser);
    setIsLoading(false);
  }, []);

  const signOut = useCallback(async () => {
    await logoutAccount();
    setUser(null);
    queryClient.clear();
    notify('You have signed out of Manor.');
  }, [notify, queryClient]);

  const authValue = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      refreshUser,
      setAuthUser,
      signOut,
    }),
    [user, isLoading, refreshUser, setAuthUser, signOut],
  );

  const themeValue = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  const noticeValue = useMemo(() => ({ notice, notify }), [notice, notify]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeContext.Provider value={themeValue}>
        <NoticeContext.Provider value={noticeValue}>
          <AuthContext.Provider value={authValue}>
            {children}
            {notice ? (
              <div
                role="status"
                aria-live="polite"
                className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-border bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg"
              >
                {notice}
              </div>
            ) : null}
          </AuthContext.Provider>
        </NoticeContext.Provider>
      </ThemeContext.Provider>
    </QueryClientProvider>
  );
}

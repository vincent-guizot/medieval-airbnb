'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import QueryState from '@/components/QueryState';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';

export function ProtectedBoundary({ allowedRoles = null, children }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user) {
      const nextParam = pathname ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(`${ROUTES.LOGIN}${nextParam}`);
    }
  }, [isLoading, user, pathname, router]);

  if (isLoading || !user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <QueryState isLoading loadingText="Verifying your royal seal and session…" />
      </div>
    );
  }

  if (Array.isArray(allowedRoles) && !allowedRoles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <QueryState
          isEmpty
          emptyTitle="Access restricted"
          emptyDescription="Your current role does not grant entry to this chamber."
          emptyActionLabel="Return to home"
          emptyActionHref={ROUTES.HOME}
        />
      </div>
    );
  }

  return children;
}

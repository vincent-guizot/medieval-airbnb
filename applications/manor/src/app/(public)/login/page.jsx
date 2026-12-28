import { Suspense } from 'react';
import QueryState from '@/components/QueryState';
import { AuthForm } from '@/features/auth';

export default function LoginPage() {
  return (
    <Suspense fallback={<QueryState isLoading />}>
      <AuthForm mode="login" />
    </Suspense>
  );
}

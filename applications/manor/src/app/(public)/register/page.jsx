import { Suspense } from 'react';
import QueryState from '@/components/QueryState';
import { AuthForm } from '@/features/auth';

export default function RegisterPage() {
  return (
    <Suspense fallback={<QueryState isLoading />}>
      <AuthForm mode="register" />
    </Suspense>
  );
}

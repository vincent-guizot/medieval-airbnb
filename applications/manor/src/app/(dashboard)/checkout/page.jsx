import { Suspense } from 'react';
import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import QueryState from '@/components/QueryState';
import { CheckoutView } from '@/features/bookings';

export default function CheckoutPage() {
  return (
    <ProtectedBoundary>
      <Suspense fallback={<QueryState isLoading />}>
        <CheckoutView />
      </Suspense>
    </ProtectedBoundary>
  );
}

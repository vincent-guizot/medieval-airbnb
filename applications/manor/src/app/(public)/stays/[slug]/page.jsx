import { Suspense } from 'react';
import QueryState from '@/components/QueryState';
import { StayDetailView } from '@/features/catalog';

export default async function StayDetailPage({ params }) {
  const { slug } = await params;
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12">
          <QueryState isLoading loadingText="Loading accommodation details…" />
        </div>
      }
    >
      <StayDetailView slug={slug} />
    </Suspense>
  );
}

import { Suspense } from 'react';
import QueryState from '@/components/QueryState';
import { SearchView } from '@/features/catalog';

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12">
          <QueryState isLoading loadingText="Searching stays across the realm…" />
        </div>
      }
    >
      <SearchView />
    </Suspense>
  );
}

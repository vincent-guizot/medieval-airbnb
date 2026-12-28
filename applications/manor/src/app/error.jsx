'use client';

import QueryState from '@/components/QueryState';

export default function GlobalError({ error, reset }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <QueryState isError error={error} onRetry={reset} />
    </div>
  );
}

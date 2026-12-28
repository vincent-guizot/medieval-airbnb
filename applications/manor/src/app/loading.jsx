import QueryState from '@/components/QueryState';

export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <QueryState isLoading loadingText="Preparing the grand hall…" />
    </div>
  );
}

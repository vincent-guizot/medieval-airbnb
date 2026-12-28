'use client';

import Link from 'next/link';
import QueryState from '@/components/QueryState';
import { Panel } from '@/components/ui/Panel';
import { CATEGORIES, ROUTES } from '@/constants';
import { categoryAssetSlug } from '@/helpers';
import { useFavorites, usePublicProperties } from '../hooks';
import { SearchBar } from './SearchBar';
import { StayCard } from './StayCard';

export function HomeView() {
  const { data, isLoading, isError, error, refetch } = usePublicProperties({
    page: 1,
    limit: 6,
  });
  const favoritesQuery = useFavorites();
  const savedSet = new Set((favoritesQuery.data || []).map((f) => f.propertySlug));
  const featured = data?.items?.slice(0, 3) || [];

  return (
    <div>
      <section className="manor-hero-bg border-b border-border py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            Stay · Explore · Experience
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-semibold leading-tight text-foreground sm:text-6xl">
            Find Your Stay in a Medieval Realm
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted sm:text-lg">
            From cozy timber inns to grand hilltop castles, discover verified hosts and transparent
            prices in Indonesian Rupiah.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={ROUTES.SEARCH}
              className="inline-flex min-h-11 items-center rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              Explore stays →
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6">
        <div className="-mt-12 relative z-10">
          <SearchBar />
        </div>

        <section aria-labelledby="categories-heading">
          <h2 id="categories-heading" className="text-center font-display text-2xl font-semibold">
            Explore by Property Type
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5 lg:grid-cols-10">
            {CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`${ROUTES.SEARCH}?type=${encodeURIComponent(category)}`}
                className="flex flex-col items-center rounded-2xl border border-border bg-surface p-3 text-center transition hover:bg-secondary-light"
              >
                <img
                  src={`/assets/traveler/illustrations/categories/${categoryAssetSlug(category)}.webp`}
                  alt=""
                  className="h-14 w-14 object-contain"
                />
                <strong className="mt-2 font-display text-sm text-foreground">{category}</strong>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="featured-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="featured-heading" className="font-display text-2xl font-semibold">
              Featured Stays
            </h2>
            <Link href={ROUTES.SEARCH} className="text-sm font-semibold text-primary hover:underline">
              View all stays →
            </Link>
          </div>

          <QueryState
            isLoading={isLoading}
            isError={isError}
            error={error}
            isEmpty={!isLoading && featured.length === 0}
            emptyTitle="No stays published yet"
            emptyDescription="Seed Scribe PostgreSQL database to explore medieval stays."
            onRetry={refetch}
          >
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((stay, idx) => (
                <StayCard
                  key={stay.id}
                  stay={stay}
                  badge={['Popular', 'Best value', 'Guest favorite'][idx] || ''}
                  isSaved={savedSet.has(stay.slug)}
                />
              ))}
            </div>
          </QueryState>
        </section>

        <Panel className="grid items-center gap-6 sm:grid-cols-3">
          <img
            src="/assets/traveler/illustrations/traveler.webp"
            alt="Medieval traveler"
            className="mx-auto max-h-48 object-contain"
          />
          <div className="space-y-2 sm:col-span-2">
            <h2 className="font-display text-2xl font-semibold">Why Choose Manor?</h2>
            <ul className="space-y-1 text-sm text-muted">
              <li>✓ Handpicked medieval inns, châteaux, villas and cabins</li>
              <li>✓ Atomic reservation protection preventing double booking</li>
              <li>✓ Transparent whole-Rupiah (IDR) pricing with simulated checkout</li>
            </ul>
          </div>
        </Panel>
      </div>
    </div>
  );
}

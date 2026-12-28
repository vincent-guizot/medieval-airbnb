'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import QueryState from '@/components/QueryState';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { AMENITIES, CATEGORIES, ROUTES } from '@/constants';
import { buildQueryString } from '@/helpers';
import { useFavorites, usePublicProperties } from '../hooks';
import { SearchBar } from './SearchBar';
import { StayCard } from './StayCard';

export function SearchView() {
  const router = useRouter();
  const sp = useSearchParams();
  const savedOnly = sp.get('saved') === '1';

  const queryParams = {
    q: sp.get('q') || '',
    type: sp.get('type') || '',
    amenity: sp.get('amenity') || '',
    minRating: sp.get('minRating') || '',
    maxPrice: sp.get('maxPrice') || '',
    guests: sp.get('guests') || '',
    checkIn: sp.get('checkIn') || '',
    checkOut: sp.get('checkOut') || '',
    sort: sp.get('sort') || '',
    limit: 50,
  };

  const propertiesQuery = usePublicProperties(queryParams);
  const favoritesQuery = useFavorites();
  const savedSet = new Set((favoritesQuery.data || []).map((f) => f.propertySlug));

  const allItems = propertiesQuery.data?.items || [];
  const items = savedOnly ? allItems.filter((s) => savedSet.has(s.slug)) : allItems;

  function updateFilter(patch) {
    const next = {
      ...queryParams,
      saved: savedOnly ? '1' : '',
      ...patch,
      limit: undefined,
    };
    router.push(`${ROUTES.SEARCH}${buildQueryString(next)}`);
  }

  function handleFilterSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    updateFilter({
      type: fd.get('type') || '',
      minRating: fd.get('minRating') || '',
      amenity: fd.get('amenity') || '',
      maxPrice: fd.get('maxPrice') || '',
    });
  }

  return (
    <div>
      <section className="manor-search-banner border-b border-border py-10 text-center">
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">
          {savedOnly ? 'Your Saved Stays' : 'Find Your Stay'}
        </h1>
        <p className="mt-1 text-sm text-muted">
          Discover remarkable accommodations across the medieval realm.
        </p>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <SearchBar initialValues={queryParams} />

        <div className="grid gap-6 lg:grid-cols-4">
          <Panel as="aside" className="h-fit space-y-4">
            <h2 className="font-display text-lg font-semibold">Search Filters</h2>
            <form onSubmit={handleFilterSubmit} className="space-y-3">
              <label className="flex flex-col gap-1 text-xs font-semibold">
                Property type
                <select
                  name="type"
                  defaultValue={queryParams.type}
                  className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
                >
                  <option value="">All types</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold">
                Minimum rating
                <select
                  name="minRating"
                  defaultValue={queryParams.minRating}
                  className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
                >
                  <option value="">Any rating</option>
                  <option value="4.8">4.8+</option>
                  <option value="4.9">4.9+</option>
                  <option value="5">5.0</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold">
                Amenity
                <select
                  name="amenity"
                  defaultValue={queryParams.amenity}
                  className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
                >
                  <option value="">All amenities</option>
                  {AMENITIES.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold">
                Max nightly rate (IDR)
                <input
                  type="number"
                  name="maxPrice"
                  min="1"
                  defaultValue={queryParams.maxPrice}
                  placeholder="Any price"
                  className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
                />
              </label>

              <div className="flex gap-2 pt-1">
                <Button type="submit" className="flex-1">
                  Apply
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    router.push(savedOnly ? `${ROUTES.SEARCH}?saved=1` : ROUTES.SEARCH)
                  }
                >
                  Reset
                </Button>
              </div>
            </form>
          </Panel>

          <section className="space-y-4 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">
                {items.length} {items.length === 1 ? 'stay' : 'stays'} found
              </h2>
              <label className="flex items-center gap-2 text-xs font-semibold">
                Sort by
                <select
                  value={queryParams.sort}
                  onChange={(e) => updateFilter({ sort: e.target.value })}
                  className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
                >
                  <option value="">Recommended</option>
                  <option value="low">Lowest price</option>
                  <option value="rating">Highest rated</option>
                  <option value="name">Name (A–Z)</option>
                </select>
              </label>
            </div>

            <QueryState
              isLoading={propertiesQuery.isLoading}
              isError={propertiesQuery.isError}
              error={propertiesQuery.error}
              isEmpty={!propertiesQuery.isLoading && items.length === 0}
              emptyTitle={savedOnly ? 'No saved stays yet' : 'No stays match your filters'}
              emptyDescription="Try broadening your dates, guest count, or maximum nightly rate."
              emptyActionLabel="Browse all stays"
              emptyActionHref={ROUTES.SEARCH}
              onRetry={propertiesQuery.refetch}
            >
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((stay) => (
                  <StayCard
                    key={stay.id}
                    stay={stay}
                    query={queryParams}
                    isSaved={savedSet.has(stay.slug)}
                  />
                ))}
              </div>
            </QueryState>
          </section>
        </div>
      </div>
    </div>
  );
}

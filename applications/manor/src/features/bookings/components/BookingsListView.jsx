'use client';

import Link from 'next/link';
import { useState } from 'react';
import QueryState from '@/components/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Panel } from '@/components/ui/Panel';
import { BOOKING_FILTERS, ROUTES } from '@/constants';
import { formatMoney, formatNiceDate } from '@/helpers';
import { useBookings } from '../hooks';

export function BookingsListView() {
  const [status, setStatus] = useState('All');
  const bookingsQuery = useBookings({
    scope: 'personal',
    status: status === 'All' ? '' : status,
    limit: 50,
  });

  const items = bookingsQuery.data?.items || [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="manor-castle-banner rounded-2xl border border-border p-6">
        <h1 className="font-display text-3xl font-semibold">My Bookings</h1>
        <p className="mt-1 text-sm text-muted">
          Follow your upcoming journeys and revisit past stays across the realm.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {BOOKING_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setStatus(filter)}
            className={`min-h-11 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
              status === filter
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-surface text-foreground hover:bg-secondary-light'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      <QueryState
        isLoading={bookingsQuery.isLoading}
        isError={bookingsQuery.isError}
        error={bookingsQuery.error}
        isEmpty={!bookingsQuery.isLoading && items.length === 0}
        emptyTitle="No bookings in this view"
        emptyDescription="Explore available inns, villas and castles to make your next reservation."
        emptyActionLabel="Explore stays"
        emptyActionHref={ROUTES.SEARCH}
        onRetry={bookingsQuery.refetch}
      >
        <div className="space-y-4">
          {items.map((b) => (
            <Panel
              key={b.id}
              className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                {b.property?.image ? (
                  <img
                    src={b.property.image}
                    alt={b.property.name}
                    className="h-20 w-28 rounded-xl object-cover"
                  />
                ) : null}
                <div>
                  <p className="font-mono text-xs text-muted">{b.referenceCode}</p>
                  <h2 className="font-display text-lg font-semibold">
                    {b.property?.name || 'Accommodation'}
                  </h2>
                  <p className="text-xs text-muted">
                    {formatNiceDate(b.checkIn)} – {formatNiceDate(b.checkOut)} · {b.guests} guest(s)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Badge status={b.status} />
                <strong className="text-sm font-bold">{formatMoney(b.total, b.currency)}</strong>
                <Link
                  href={ROUTES.BOOKING_DETAIL(b.referenceCode)}
                  className="inline-flex min-h-11 items-center rounded-xl border border-border bg-secondary px-4 text-xs font-semibold text-secondary-foreground hover:bg-secondary-hover"
                >
                  View details →
                </Link>
              </div>
            </Panel>
          ))}
        </div>
      </QueryState>
    </div>
  );
}

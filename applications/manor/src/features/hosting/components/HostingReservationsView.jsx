'use client';

import Link from 'next/link';
import { useState } from 'react';
import QueryState from '@/components/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { BOOKING_FILTERS, ROUTES } from '@/constants';
import { useBookingActionMutation, useBookings } from '@/features/bookings/hooks';
import { formatMoney, formatNiceDate, localDay } from '@/helpers';
import { useNotice } from '@/hooks/useNotice';
import { errorMessageFor } from '@/lib/error-messages';

export function HostingReservationsView() {
  const { notify } = useNotice();
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');

  const bookingsQuery = useBookings({
    scope: 'hosting',
    status: status === 'All' ? '' : status,
    q: search,
    limit: 50,
  });
  const actionMutation = useBookingActionMutation();

  const items = bookingsQuery.data?.items || [];
  const today = localDay(0);

  async function handleTransition(ref, action) {
    try {
      await actionMutation.mutateAsync({ idOrRef: ref, payload: { action } });
      notify(action === 'check-in' ? 'Guest checked in.' : 'Guest checked out.');
    } catch (err) {
      notify(errorMessageFor(err));
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Guest Reservations</h1>
          <p className="text-sm text-muted">
            Review guest stays and handle check-in and check-out transitions.
          </p>
        </div>
        <Link href={ROUTES.HOSTING} className="text-xs font-semibold text-primary hover:underline">
          ← Hosting Dashboard
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {BOOKING_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`min-h-11 rounded-xl border px-3.5 text-xs font-semibold ${
                status === s
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-surface text-foreground'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search reference, guest, or property…"
          className="min-h-11 w-full rounded-xl border border-control-border bg-surface px-3.5 text-sm sm:w-72"
        />
      </div>

      <QueryState
        isLoading={bookingsQuery.isLoading}
        isError={bookingsQuery.isError}
        error={bookingsQuery.error}
        isEmpty={!bookingsQuery.isLoading && items.length === 0}
        emptyTitle="No guest reservations match your filters"
        onRetry={bookingsQuery.refetch}
      >
        <Panel className="overflow-x-auto p-0">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-border bg-secondary-light text-xs uppercase text-muted">
              <tr>
                <th className="p-3.5">Reference</th>
                <th className="p-3.5">Guest</th>
                <th className="p-3.5">Property</th>
                <th className="p-3.5">Dates</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((b) => {
                const canCheckIn =
                  b.status === 'Upcoming' && b.checkIn <= today && b.checkOut > today;
                const canCheckOut = b.status === 'Staying now';
                return (
                  <tr key={b.id}>
                    <td className="p-3.5 font-mono text-xs font-semibold">{b.referenceCode}</td>
                    <td className="p-3.5">
                      <strong className="block">{b.guestName}</strong>
                      <span className="text-xs text-muted">{b.guestEmail}</span>
                    </td>
                    <td className="p-3.5">{b.property?.name}</td>
                    <td className="p-3.5 text-xs">
                      {formatNiceDate(b.checkIn)} – {formatNiceDate(b.checkOut)}
                    </td>
                    <td className="p-3.5 font-semibold">{formatMoney(b.total, b.currency)}</td>
                    <td className="p-3.5">
                      <Badge status={b.status} />
                    </td>
                    <td className="p-3.5">
                      {canCheckIn ? (
                        <Button
                          onClick={() => handleTransition(b.referenceCode, 'check-in')}
                          disabled={actionMutation.isPending}
                        >
                          Check in
                        </Button>
                      ) : canCheckOut ? (
                        <Button
                          variant="accent"
                          onClick={() => handleTransition(b.referenceCode, 'check-out')}
                          disabled={actionMutation.isPending}
                        >
                          Check out
                        </Button>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
      </QueryState>
    </div>
  );
}

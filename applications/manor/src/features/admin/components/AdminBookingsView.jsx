'use client';

import { useState } from 'react';
import QueryState from '@/components/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { BOOKING_FILTERS } from '@/constants';
import { useBookingActionMutation, useBookings } from '@/features/bookings/hooks';
import { formatMoney, formatNiceDate } from '@/helpers';
import { useNotice } from '@/hooks/useNotice';
import { errorMessageFor } from '@/lib/error-messages';
import { AdminShell } from './AdminShell';

export function AdminBookingsView() {
  const { notify } = useNotice();
  const [status, setStatus] = useState('All');
  const [q, setQ] = useState('');

  const bookingsQuery = useBookings({
    scope: 'admin',
    status: status === 'All' ? '' : status,
    q,
    limit: 50,
  });
  const actionMutation = useBookingActionMutation();
  const items = bookingsQuery.data?.items || [];

  async function handleAdminCancel(ref) {
    try {
      await actionMutation.mutateAsync({ idOrRef: ref, payload: { action: 'cancel' } });
      notify(`Reservation ${ref} cancelled by Admin.`);
    } catch (err) {
      notify(errorMessageFor(err));
    }
  }

  return (
    <AdminShell
      title="Bookings & Disputes"
      description="Inspect reservations across all hosts and cancel problematic upcoming bookings."
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {BOOKING_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`min-h-11 rounded-xl border px-3 text-xs font-semibold ${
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
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search reference, guest, or stay…"
          className="min-h-11 w-full rounded-xl border border-control-border bg-surface px-3.5 text-sm sm:w-72"
        />
      </div>

      <QueryState
        isLoading={bookingsQuery.isLoading}
        isError={bookingsQuery.isError}
        error={bookingsQuery.error}
        isEmpty={!bookingsQuery.isLoading && items.length === 0}
        emptyTitle="No bookings found"
        onRetry={bookingsQuery.refetch}
      >
        <Panel className="overflow-x-auto p-0">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-border bg-secondary-light text-xs uppercase text-muted">
              <tr>
                <th className="p-3.5">Reference</th>
                <th className="p-3.5">Property</th>
                <th className="p-3.5">Guest</th>
                <th className="p-3.5">Dates</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((b) => (
                <tr key={b.id}>
                  <td className="p-3.5 font-mono text-xs font-semibold">{b.referenceCode}</td>
                  <td className="p-3.5">{b.property?.name}</td>
                  <td className="p-3.5">{b.guestName}</td>
                  <td className="p-3.5 text-xs">
                    {formatNiceDate(b.checkIn)} – {formatNiceDate(b.checkOut)}
                  </td>
                  <td className="p-3.5 font-semibold">{formatMoney(b.total, b.currency)}</td>
                  <td className="p-3.5">
                    <Badge status={b.status} />
                  </td>
                  <td className="p-3.5">
                    {b.status === 'Upcoming' ? (
                      <Button
                        variant="destructive"
                        onClick={() => handleAdminCancel(b.referenceCode)}
                        disabled={actionMutation.isPending}
                      >
                        Cancel
                      </Button>
                    ) : (
                      <span className="text-xs text-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </QueryState>
    </AdminShell>
  );
}

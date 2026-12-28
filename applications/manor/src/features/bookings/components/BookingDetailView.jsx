'use client';

import Link from 'next/link';
import { useState } from 'react';
import QueryState from '@/components/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { ROUTES } from '@/constants';
import { formatMoney, formatNiceDate, localDay } from '@/helpers';
import { useNotice } from '@/hooks/useNotice';
import { errorMessageFor } from '@/lib/error-messages';
import { useBooking, useBookingActionMutation } from '../hooks';

export function BookingDetailView({ referenceCode }) {
  const { notify } = useNotice();
  const bookingQuery = useBooking(referenceCode);
  const actionMutation = useBookingActionMutation();

  const [editingDates, setEditingDates] = useState(false);
  const [nextIn, setNextIn] = useState('');
  const [nextOut, setNextOut] = useState('');
  const [actionError, setActionError] = useState('');

  const b = bookingQuery.data;

  if (bookingQuery.isLoading || bookingQuery.isError || !b) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <QueryState
          isLoading={bookingQuery.isLoading}
          isError={bookingQuery.isError}
          error={bookingQuery.error}
          isEmpty={!bookingQuery.isLoading && !b}
          emptyTitle="Booking unavailable"
          emptyActionLabel="My bookings"
          emptyActionHref={ROUTES.BOOKINGS}
          onRetry={bookingQuery.refetch}
        />
      </div>
    );
  }

  async function handleCancel() {
    setActionError('');
    try {
      await actionMutation.mutateAsync({
        idOrRef: b.referenceCode,
        payload: { action: 'cancel' },
      });
      notify('Booking cancelled.');
    } catch (err) {
      setActionError(errorMessageFor(err));
    }
  }

  async function handleSaveDates(e) {
    e.preventDefault();
    setActionError('');
    try {
      await actionMutation.mutateAsync({
        idOrRef: b.referenceCode,
        payload: { action: 'change-dates', checkIn: nextIn, checkOut: nextOut },
      });
      setEditingDates(false);
      notify('Booking dates updated.');
    } catch (err) {
      setActionError(errorMessageFor(err));
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <Panel className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-muted">Booking Reference</p>
          <h1 className="font-mono text-2xl font-bold">{b.referenceCode}</h1>
        </div>
        <Badge status={b.status} />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="space-y-4 lg:col-span-2">
          {b.property?.image ? (
            <img
              src={b.property.image}
              alt={b.property.name}
              className="aspect-video w-full rounded-xl object-cover"
            />
          ) : null}
          <div>
            <h2 className="font-display text-2xl font-semibold">{b.property?.name}</h2>
            <p className="text-xs text-muted">{b.property?.place}</p>
          </div>

          <dl className="grid gap-2 border-y border-border py-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted">Check-in</dt>
              <dd className="font-semibold">{formatNiceDate(b.checkIn)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Check-out</dt>
              <dd className="font-semibold">{formatNiceDate(b.checkOut)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Room</dt>
              <dd className="font-semibold">{b.roomLabel}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Guests</dt>
              <dd className="font-semibold">{b.guests}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Guest</dt>
              <dd className="font-semibold">
                {b.guestName} ({b.guestEmail})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Simulated Payment</dt>
              <dd className="font-semibold">
                {b.paymentMethod} · {b.status === 'Cancelled' ? 'Voided' : 'Confirmed'}
              </dd>
            </div>
          </dl>

          {b.specialRequest ? (
            <p className="text-sm text-muted">Special request: {b.specialRequest}</p>
          ) : null}

          <div className="flex items-center justify-between text-lg font-bold">
            <span>Total</span>
            <span>{formatMoney(b.total, b.currency)}</span>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel className="space-y-3">
            <h2 className="font-display text-lg font-semibold">Booking Actions</h2>
            {actionError ? (
              <p role="alert" className="text-xs font-semibold text-destructive">
                {actionError}
              </p>
            ) : null}

            {b.status === 'Upcoming' ? (
              <div className="space-y-2">
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    setNextIn(b.checkIn);
                    setNextOut(b.checkOut);
                    setEditingDates((v) => !v);
                  }}
                >
                  Change stay dates
                </Button>
                <Button
                  variant="destructive"
                  className="w-full"
                  disabled={actionMutation.isPending}
                  onClick={handleCancel}
                >
                  Cancel booking
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted">
                No date changes or cancellations are available for {b.status.toLowerCase()} bookings.
              </p>
            )}

            {editingDates ? (
              <form onSubmit={handleSaveDates} className="space-y-3 border-t border-border pt-3">
                <label className="flex flex-col gap-1 text-xs font-semibold">
                  New check-in
                  <input
                    type="date"
                    min={localDay(0)}
                    value={nextIn}
                    onChange={(e) => setNextIn(e.target.value)}
                    required
                    className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold">
                  New check-out
                  <input
                    type="date"
                    min={nextIn || localDay(1)}
                    value={nextOut}
                    onChange={(e) => setNextOut(e.target.value)}
                    required
                    className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
                  />
                </label>
                <Button type="submit" className="w-full" disabled={actionMutation.isPending}>
                  Save new dates
                </Button>
              </form>
            ) : null}

            <Link
              href={ROUTES.BOOKINGS}
              className="block pt-2 text-xs font-semibold text-primary hover:underline"
            >
              ← Back to my bookings
            </Link>
          </Panel>
        </div>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import QueryState from '@/components/QueryState';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Panel } from '@/components/ui/Panel';
import { PAYMENT_METHODS, ROUTES } from '@/constants';
import { usePublicProperty } from '@/features/catalog/hooks';
import { calculateNights, formatMoney, formatNiceDate, localDay } from '@/helpers';
import { useAuth } from '@/hooks/useAuth';
import { useNotice } from '@/hooks/useNotice';
import { errorMessageFor } from '@/lib/error-messages';
import { useCreateBookingMutation } from '../hooks';
import { checkoutFormSchema } from '../schemas';

export function CheckoutView() {
  const router = useRouter();
  const sp = useSearchParams();
  const { user } = useAuth();
  const { notify } = useNotice();

  const staySlug = sp.get('stay') || '';
  const checkIn = sp.get('checkIn') || localDay(1);
  const checkOut = sp.get('checkOut') || localDay(3);
  const guests = Number(sp.get('guests') || 2);
  const roomIndex = Number(sp.get('roomIndex') || 0);

  const stayQuery = usePublicProperty(staySlug);
  const createBooking = useCreateBookingMutation();

  const [values, setValues] = useState({
    guestName: user?.name || '',
    guestEmail: user?.email || '',
    specialRequest: '',
    paymentMethod: 'Card',
  });
  const [errorMsg, setErrorMsg] = useState('');

  if (!staySlug) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <QueryState
          isEmpty
          emptyTitle="Choose a stay to begin checkout"
          emptyActionLabel="Explore stays"
          emptyActionHref={ROUTES.SEARCH}
        />
      </div>
    );
  }

  if (stayQuery.isLoading || stayQuery.isError || !stayQuery.data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <QueryState
          isLoading={stayQuery.isLoading}
          isError={stayQuery.isError}
          error={stayQuery.error}
          onRetry={stayQuery.refetch}
        />
      </div>
    );
  }

  const stay = stayQuery.data;
  const rooms = stay.rooms?.length ? stay.rooms : [{ name: stay.roomName, extraPrice: 0 }];
  const room = rooms[roomIndex] || rooms[0];
  const nights = Math.max(1, calculateNights(checkIn, checkOut));
  const nightlyRate = stay.price + (Number(room.extraPrice) || 0);
  const total = nightlyRate * nights;

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    const parsed = checkoutFormSchema.safeParse(values);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Check guest details.');
      return;
    }
    try {
      const booking = await createBooking.mutateAsync({
        propertyId: stay.slug,
        checkIn,
        checkOut,
        guests,
        roomIndex,
        ...parsed.data,
      });
      notify(`Simulated payment confirmed · Reference ${booking.referenceCode}`);
      router.push(ROUTES.BOOKING_DETAIL(booking.referenceCode));
    } catch (err) {
      setErrorMsg(errorMessageFor(err, 'Unable to confirm booking.'));
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Checkout &amp; Simulated Payment</h1>
        <p className="text-sm text-muted">
          ① Booking details → ② Simulated payment → ③ Instant confirmation
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <Panel as="form" onSubmit={handleSubmit} className="space-y-5 lg:col-span-2">
          <h2 className="font-display text-xl font-semibold">Guest Information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              name="guestName"
              value={values.guestName}
              onChange={(e) => setValues((p) => ({ ...p, guestName: e.target.value }))}
              required
            />
            <Input
              label="Email address"
              name="guestEmail"
              type="email"
              value={values.guestEmail}
              onChange={(e) => setValues((p) => ({ ...p, guestEmail: e.target.value }))}
              required
            />
          </div>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Special requests
            <textarea
              name="specialRequest"
              rows={3}
              maxLength={500}
              value={values.specialRequest}
              onChange={(e) => setValues((p) => ({ ...p, specialRequest: e.target.value }))}
              placeholder="Arrival notes or dietary requests for your host…"
              className="rounded-xl border border-control-border bg-surface p-3 text-sm text-foreground"
            />
          </label>

          <div className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold">Simulated Payment Method</h2>
            {PAYMENT_METHODS.map((pm) => (
              <label
                key={pm.id}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-surface p-3.5 hover:bg-secondary-light"
              >
                <span className="flex items-center gap-3 text-sm font-semibold">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={pm.id}
                    checked={values.paymentMethod === pm.id}
                    onChange={(e) => setValues((p) => ({ ...p, paymentMethod: e.target.value }))}
                  />
                  {pm.label}
                </span>
                <span className="flex items-center gap-2">
                  {pm.icons.map((ic) => (
                    <img
                      key={ic}
                      src={`/assets/traveler/brands/payments/${ic}.svg`}
                      alt={ic}
                      className="h-5 w-8 object-contain"
                    />
                  ))}
                </span>
              </label>
            ))}
          </div>

          <p className="rounded-xl bg-secondary-light p-3 text-xs text-muted">
            Simulated payment · Creates a persisted booking in Scribe API without real monetary charges.
          </p>

          {errorMsg ? (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {errorMsg}
            </p>
          ) : null}

          <Button type="submit" className="w-full" disabled={createBooking.isPending}>
            {createBooking.isPending ? 'Confirming reservation…' : 'Confirm simulated payment'}
          </Button>
        </Panel>

        <Panel as="aside" className="h-fit space-y-4">
          <img
            src={stay.image}
            alt={stay.name}
            className="aspect-video w-full rounded-xl object-cover"
          />
          <div>
            <h2 className="font-display text-xl font-semibold">{stay.name}</h2>
            <p className="text-xs text-muted">{stay.place}</p>
          </div>
          <dl className="space-y-2 border-y border-border py-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Check-in</dt>
              <dd className="font-semibold">{formatNiceDate(checkIn)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Check-out</dt>
              <dd className="font-semibold">{formatNiceDate(checkOut)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Room</dt>
              <dd className="font-semibold">{room.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Guests</dt>
              <dd className="font-semibold">{guests}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Rate ({nights} nights)</dt>
              <dd className="font-semibold">{formatMoney(nightlyRate)} / night</dd>
            </div>
          </dl>
          <div className="flex items-center justify-between text-base font-bold">
            <span>Total</span>
            <span>{formatMoney(total)}</span>
          </div>
          <Link
            href={ROUTES.STAY_DETAIL(stay.slug)}
            className="block text-center text-xs font-semibold text-primary hover:underline"
          >
            Edit stay selection
          </Link>
        </Panel>
      </div>
    </div>
  );
}

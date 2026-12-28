'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import QueryState from '@/components/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { ROUTES } from '@/constants';
import { buildQueryString, calculateNights, formatMoney, localDay } from '@/helpers';
import { useAuth } from '@/hooks/useAuth';
import { useNotice } from '@/hooks/useNotice';
import { useFavorites, usePublicProperty, useToggleFavoriteMutation } from '../hooks';

export function StayDetailView({ slug }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { notify } = useNotice();

  const propertyQuery = usePublicProperty(slug);
  const favoritesQuery = useFavorites();
  const toggleFav = useToggleFavoriteMutation();

  const [checkIn, setCheckIn] = useState(sp.get('checkIn') || localDay(1));
  const [checkOut, setCheckOut] = useState(sp.get('checkOut') || localDay(3));
  const [guests, setGuests] = useState(Number(sp.get('guests') || 2));
  const [roomIndex, setRoomIndex] = useState(Number(sp.get('roomIndex') || 0));
  const [formError, setFormError] = useState('');

  const stay = propertyQuery.data;
  const isSaved = Boolean(
    stay && (favoritesQuery.data || []).some((f) => f.propertySlug === stay.slug),
  );

  if (propertyQuery.isLoading || propertyQuery.isError || !stay) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <QueryState
          isLoading={propertyQuery.isLoading}
          isError={propertyQuery.isError}
          error={propertyQuery.error}
          isEmpty={!propertyQuery.isLoading && !stay}
          emptyTitle="Accommodation not found"
          emptyActionLabel="Explore stays"
          emptyActionHref={ROUTES.SEARCH}
          onRetry={propertyQuery.refetch}
        />
      </div>
    );
  }

  const rooms =
    Array.isArray(stay.rooms) && stay.rooms.length > 0
      ? stay.rooms
      : [{ name: stay.roomName || 'Entire accommodation', bed: stay.bed, extraPrice: 0, maxGuests: stay.capacity }];
  const selectedRoom = rooms[roomIndex] || rooms[0];
  const nightlyRate = stay.price + (Number(selectedRoom.extraPrice) || 0);
  const nights = calculateNights(checkIn, checkOut);
  const estimatedTotal = Math.max(1, nights) * nightlyRate;

  function handleReserve(e) {
    e.preventDefault();
    setFormError('');
    if (checkIn < localDay(0) || nights <= 0) {
      setFormError('Choose future stay dates with check-out after check-in.');
      return;
    }
    const maxAllowed = selectedRoom.maxGuests || stay.capacity;
    if (guests < 1 || guests > maxAllowed) {
      setFormError(`Selected room accommodates up to ${maxAllowed} guest(s).`);
      return;
    }
    const checkoutHref = `${ROUTES.CHECKOUT}${buildQueryString({
      stay: stay.slug,
      checkIn,
      checkOut,
      guests,
      roomIndex,
    })}`;
    if (!isAuthenticated) {
      router.push(`${ROUTES.LOGIN}?next=${encodeURIComponent(checkoutHref)}`);
      return;
    }
    router.push(checkoutHref);
  }

  async function handleSave() {
    if (!isAuthenticated) {
      router.push(`${ROUTES.LOGIN}?next=${encodeURIComponent(ROUTES.STAY_DETAIL(stay.slug))}`);
      return;
    }
    await toggleFav.mutateAsync({ propertyId: stay.slug, isSaved });
    notify(isSaved ? 'Removed from saved stays.' : 'Stay saved.');
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted">
          <Link href={ROUTES.SEARCH} className="text-primary hover:underline">
            Stays
          </Link>{' '}
          / {stay.type}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">{stay.name}</h1>
          <Badge tone="accent">★ {Number(stay.rating).toFixed(1)}</Badge>
        </div>
        <p className="text-sm text-muted">
          ⌖ {stay.place} · Hosted by <strong className="text-foreground">{stay.hostDisplayName}</strong>
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-border bg-secondary">
            <img src={stay.image} alt={stay.name} className="max-h-105 w-full object-cover" />
          </div>

          <Panel className="space-y-3">
            <h2 className="font-display text-xl font-semibold">About this stay</h2>
            <p className="text-sm text-foreground">{stay.description}</p>
            <p className="text-xs text-muted">
              Maximum capacity: {stay.capacity} guests · Currency: {stay.currency}
            </p>
          </Panel>

          <Panel className="space-y-3">
            <h2 className="font-display text-xl font-semibold">Available Rooms &amp; Rates</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {rooms.map((room, idx) => {
                const active = idx === roomIndex;
                return (
                  <button
                    key={room.name}
                    type="button"
                    onClick={() => setRoomIndex(idx)}
                    className={`rounded-xl border p-4 text-left transition ${
                      active
                        ? 'border-primary bg-primary-light text-foreground'
                        : 'border-border bg-surface text-foreground hover:bg-secondary-light'
                    }`}
                  >
                    <strong className="block font-display text-base">{room.name}</strong>
                    <span className="block text-xs text-muted">{room.bed}</span>
                    <span className="mt-2 block text-sm font-bold">
                      {formatMoney(stay.price + (Number(room.extraPrice) || 0))} / night
                    </span>
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel className="space-y-3">
            <h2 className="font-display text-xl font-semibold">Amenities</h2>
            <div className="flex flex-wrap gap-2">
              {(stay.amenities || []).map((amenity) => (
                <span
                  key={amenity}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-secondary-light px-3 py-2 text-xs font-semibold text-foreground"
                >
                  {amenity}
                </span>
              ))}
            </div>
          </Panel>
        </div>

        <Panel as="aside" className="h-fit space-y-4">
          <div>
            <span className="font-display text-2xl font-bold text-foreground">
              {formatMoney(nightlyRate)}
            </span>{' '}
            <span className="text-xs text-muted">/ night</span>
          </div>

          <form onSubmit={handleReserve} className="space-y-3">
            <label className="flex flex-col gap-1 text-xs font-semibold">
              Check-in
              <input
                type="date"
                min={localDay(0)}
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                required
                className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              Check-out
              <input
                type="date"
                min={checkIn || localDay(1)}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                required
                className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              Room
              <select
                value={roomIndex}
                onChange={(e) => setRoomIndex(Number(e.target.value))}
                className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
              >
                {rooms.map((r, idx) => (
                  <option key={r.name} value={idx}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              Guests
              <input
                type="number"
                min="1"
                max={stay.capacity}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                required
                className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
              />
            </label>

            {nights > 0 ? (
              <div className="rounded-xl bg-secondary-light p-3 text-sm">
                <div className="flex justify-between">
                  <span>{nights} night(s)</span>
                  <strong>{formatMoney(estimatedTotal)}</strong>
                </div>
              </div>
            ) : null}

            {formError ? (
              <p role="alert" className="text-xs font-semibold text-destructive">
                {formError}
              </p>
            ) : null}

            <Button type="submit" className="w-full">
              Reserve your stay
            </Button>
            <Button variant="secondary" onClick={handleSave} className="w-full">
              {isSaved ? '♥ Saved' : '♡ Save this stay'}
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}

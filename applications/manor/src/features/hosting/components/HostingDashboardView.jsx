'use client';

import Link from 'next/link';
import { useState } from 'react';
import QueryState from '@/components/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Panel } from '@/components/ui/Panel';
import { ROLES, ROUTES } from '@/constants';
import { useBookings } from '@/features/bookings/hooks';
import { formatMoney, formatNiceDate } from '@/helpers';
import { useAuth } from '@/hooks/useAuth';
import { useManagedProperties } from '../hooks';

export function HostingDashboardView() {
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState('');
  const propsQuery = useManagedProperties({ status: statusFilter, limit: 50 });
  const bookingsQuery = useBookings({ scope: 'hosting', limit: 50 });

  const properties = propsQuery.data?.items || [];
  const bookings = bookingsQuery.data?.items || [];
  const upcoming = bookings.filter((b) => b.status === 'Upcoming');
  const stayingNow = bookings.filter((b) => b.status === 'Staying now');
  const isHost = user?.role === ROLES.HOST || user?.role === ROLES.ADMIN;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="manor-castle-banner flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Hosting Area</p>
          <h1 className="font-display text-3xl font-semibold">
            Welcome, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-sm text-muted">
            {isHost
              ? 'Manage your properties, nightly rates, availability calendars, and guests.'
              : 'Manage availability calendars and guest reservations for your assigned properties.'}
          </p>
        </div>
        <Link
          href={ROUTES.HOSTING_RESERVATIONS}
          className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          Guest Reservations →
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Panel>
          <p className="text-xs text-muted">Properties</p>
          <p className="font-display text-2xl font-bold">{properties.length}</p>
        </Panel>
        <Panel>
          <p className="text-xs text-muted">Upcoming Stays</p>
          <p className="font-display text-2xl font-bold">{upcoming.length}</p>
        </Panel>
        <Panel>
          <p className="text-xs text-muted">Staying Now</p>
          <p className="font-display text-2xl font-bold">{stayingNow.length}</p>
        </Panel>
        <Panel>
          <p className="text-xs text-muted">Total Reservations</p>
          <p className="font-display text-2xl font-bold">{bookings.length}</p>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold">
              {isHost ? 'My Properties' : 'Assigned Properties'}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {['', 'Active', 'Inactive', 'Draft'].map((s) => (
                <button
                  key={s || 'All'}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`min-h-11 rounded-xl border px-3 text-xs font-semibold ${
                    statusFilter === s
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-surface text-foreground'
                  }`}
                >
                  {s || 'All'}
                </button>
              ))}
            </div>
          </div>

          <QueryState
            isLoading={propsQuery.isLoading}
            isError={propsQuery.isError}
            error={propsQuery.error}
            isEmpty={!propsQuery.isLoading && properties.length === 0}
            emptyTitle="No active hosting properties"
            emptyDescription="Accept a Co-host invitation or contact an Administrator for Host assignment."
            emptyActionLabel="View invitations"
            emptyActionHref={ROUTES.INVITATIONS}
            onRetry={propsQuery.refetch}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {properties.map((p) => (
                <Panel key={p.id} className="space-y-3">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="aspect-video w-full rounded-xl object-cover"
                  />
                  <div className="flex items-center justify-between">
                    <Badge status={p.status} />
                    <span className="text-xs font-semibold">★ {Number(p.rating).toFixed(1)}</span>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold">{p.name}</h3>
                    <p className="text-xs text-muted">{p.place}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-2 text-xs">
                    <span>{p.bookingsCount || 0} reservations</span>
                    <strong>
                      {isHost ? formatMoney(p.revenue || 0) : `${formatMoney(p.price)} / night`}
                    </strong>
                  </div>
                  <Link
                    href={ROUTES.HOSTING_PROPERTY(p.slug)}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-secondary text-xs font-semibold text-secondary-foreground hover:bg-secondary-hover"
                  >
                    Manage property &amp; calendar →
                  </Link>
                </Panel>
              ))}
            </div>
          </QueryState>
        </section>

        <Panel as="aside" className="h-fit space-y-3">
          <h2 className="font-display text-lg font-semibold">Upcoming Arrivals</h2>
          {upcoming.length === 0 ? (
            <p className="text-xs text-muted">No upcoming reservations scheduled.</p>
          ) : (
            <div className="space-y-3">
              {upcoming.slice(0, 5).map((b) => (
                <Link
                  key={b.id}
                  href={`${ROUTES.HOSTING_RESERVATIONS}?ref=${encodeURIComponent(b.referenceCode)}`}
                  className="block rounded-xl border border-border p-3 hover:bg-secondary-light"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-sm">{b.guestName}</strong>
                    <Badge status={b.status} />
                  </div>
                  <p className="text-xs text-muted">
                    {b.property?.name} · {formatNiceDate(b.checkIn)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

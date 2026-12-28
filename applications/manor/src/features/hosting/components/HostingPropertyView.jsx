'use client';

import Link from 'next/link';
import { useState } from 'react';
import QueryState from '@/components/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Panel } from '@/components/ui/Panel';
import { ROUTES } from '@/constants';
import { formatMoney, localDay } from '@/helpers';
import { useNotice } from '@/hooks/useNotice';
import { errorMessageFor } from '@/lib/error-messages';
import {
  useInviteStaffMutation,
  useManagedProperty,
  usePropertyAvailabilityMutation,
  usePropertyStaff,
  useRevokeStaffMutation,
  useUpdatePropertyMutation,
} from '../hooks';

export function HostingPropertyView({ slug }) {
  const { notify } = useNotice();
  const [tab, setTab] = useState('calendar');

  const propQuery = useManagedProperty(slug);
  const prop = propQuery.data;
  const isOwner = Boolean(prop?.isOwner);

  const staffQuery = usePropertyStaff(prop?.slug, isOwner && tab === 'staff');
  const updateProp = useUpdatePropertyMutation();
  const updateAvail = usePropertyAvailabilityMutation();
  const inviteStaff = useInviteStaffMutation();
  const revokeStaff = useRevokeStaffMutation();

  const [availFrom, setAvailFrom] = useState(localDay(1));
  const [availTo, setAvailTo] = useState(localDay(2));
  const [availAction, setAvailAction] = useState('block');
  const [inviteEmail, setInviteEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (propQuery.isLoading || propQuery.isError || !prop) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <QueryState
          isLoading={propQuery.isLoading}
          isError={propQuery.isError}
          error={propQuery.error}
          isEmpty={!propQuery.isLoading && !prop}
          emptyTitle="Property unavailable"
          emptyActionLabel="Back to Hosting Dashboard"
          emptyActionHref={ROUTES.HOSTING}
          onRetry={propQuery.refetch}
        />
      </div>
    );
  }

  const tabs = [
    ['calendar', 'Availability Calendar'],
    ['information', 'Information'],
    ['rooms', 'Rooms & Capacity'],
    ...(isOwner
      ? [
          ['pricing', 'Pricing'],
          ['staff', 'Co-hosts'],
        ]
      : []),
  ];

  async function handleAvailability(e) {
    e.preventDefault();
    setErrorMsg('');
    try {
      await updateAvail.mutateAsync({
        slug: prop.slug,
        payload: { from: availFrom, to: availTo, block: availAction === 'block' },
      });
      notify('Availability calendar updated.');
    } catch (err) {
      setErrorMsg(errorMessageFor(err));
    }
  }

  async function handlePropertyUpdate(e) {
    e.preventDefault();
    setErrorMsg('');
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    if (payload.price) payload.price = Number(payload.price);
    if (payload.capacity) payload.capacity = Number(payload.capacity);
    try {
      await updateProp.mutateAsync({ slug: prop.slug, payload });
      notify('Property details saved.');
    } catch (err) {
      setErrorMsg(errorMessageFor(err));
    }
  }

  async function handleInvite(e) {
    e.preventDefault();
    setErrorMsg('');
    try {
      await inviteStaff.mutateAsync({ propertyId: prop.slug, email: inviteEmail });
      setInviteEmail('');
      notify('Co-host invitation sent.');
    } catch (err) {
      setErrorMsg(errorMessageFor(err));
    }
  }

  async function handleRevoke(invId) {
    setErrorMsg('');
    try {
      await revokeStaff.mutateAsync(invId);
      notify('Co-host access revoked.');
    } catch (err) {
      setErrorMsg(errorMessageFor(err));
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <Link href={ROUTES.HOSTING} className="font-semibold text-primary hover:underline">
          ← Hosting Dashboard
        </Link>
        {prop.status === 'Active' ? (
          <Link href={ROUTES.STAY_DETAIL(prop.slug)} className="font-semibold text-primary hover:underline">
            View public listing ↗
          </Link>
        ) : null}
      </div>

      <Panel className="grid gap-6 md:grid-cols-3">
        <img
          src={prop.image}
          alt={prop.name}
          className="aspect-video w-full rounded-xl object-cover"
        />
        <div className="space-y-2 md:col-span-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-semibold">{prop.name}</h1>
            <Badge status={prop.status} />
          </div>
          <p className="text-xs text-muted">
            ⌖ {prop.place} · {prop.type} · ★ {Number(prop.rating).toFixed(1)} · Base rate{' '}
            {formatMoney(prop.price)}
          </p>
          <p className="text-sm">{prop.description}</p>
        </div>
      </Panel>

      <div className="flex flex-wrap gap-2">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setErrorMsg('');
              setTab(key);
            }}
            className={`min-h-11 rounded-xl border px-4 text-xs font-semibold ${
              tab === key
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-surface text-foreground'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {errorMsg ? (
        <p role="alert" className="rounded-xl bg-destructive-light p-3 text-sm font-semibold text-foreground">
          {errorMsg}
        </p>
      ) : null}

      {tab === 'calendar' ? (
        <div className="grid gap-6 md:grid-cols-2">
          <Panel as="form" onSubmit={handleAvailability} className="space-y-4">
            <h2 className="font-display text-xl font-semibold">Set Availability</h2>
            <Input
              label="First date"
              type="date"
              min={localDay(0)}
              value={availFrom}
              onChange={(e) => setAvailFrom(e.target.value)}
              required
            />
            <Input
              label="Last date"
              type="date"
              min={availFrom || localDay(0)}
              value={availTo}
              onChange={(e) => setAvailTo(e.target.value)}
              required
            />
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Action
              <select
                value={availAction}
                onChange={(e) => setAvailAction(e.target.value)}
                className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
              >
                <option value="block">Block dates</option>
                <option value="open">Unblock dates</option>
              </select>
            </label>
            <Button type="submit" disabled={updateAvail.isPending}>
              Save availability
            </Button>
          </Panel>

          <Panel className="space-y-3">
            <h2 className="font-display text-xl font-semibold">Blocked Dates</h2>
            {(prop.blockedDates || []).length === 0 ? (
              <p className="text-sm text-muted">All unbooked future dates are currently open.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {prop.blockedDates.map((d) => (
                  <Badge key={d} tone="warning">
                    {d}
                  </Badge>
                ))}
              </div>
            )}
          </Panel>
        </div>
      ) : null}

      {tab === 'information' ? (
        <Panel className="space-y-4">
          <h2 className="font-display text-xl font-semibold">Property Information</h2>
          {isOwner ? (
            <form onSubmit={handlePropertyUpdate} className="space-y-4">
              <Input label="Property name" name="name" defaultValue={prop.name} required />
              <Input label="Location" name="place" defaultValue={prop.place} required />
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Description
                <textarea
                  name="description"
                  rows={4}
                  defaultValue={prop.description}
                  required
                  className="rounded-xl border border-control-border bg-surface p-3 text-sm"
                />
              </label>
              <Button type="submit" disabled={updateProp.isPending}>
                Save changes
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted">
              Only the property Host can modify property information.
            </p>
          )}
        </Panel>
      ) : null}

      {tab === 'rooms' ? (
        <Panel className="space-y-4">
          <h2 className="font-display text-xl font-semibold">Rooms &amp; Capacity</h2>
          {isOwner ? (
            <form onSubmit={handlePropertyUpdate} className="space-y-4">
              <Input label="Primary room name" name="roomName" defaultValue={prop.roomName} required />
              <Input label="Bed configuration" name="bed" defaultValue={prop.bed} required />
              <Input
                label="Maximum guests"
                name="capacity"
                type="number"
                min="1"
                defaultValue={prop.capacity}
                required
              />
              <Button type="submit" disabled={updateProp.isPending}>
                Save room configuration
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted">
              {prop.roomName} · {prop.bed} · Max {prop.capacity} guests
            </p>
          )}
        </Panel>
      ) : null}

      {tab === 'pricing' && isOwner ? (
        <Panel as="form" onSubmit={handlePropertyUpdate} className="max-w-lg space-y-4">
          <h2 className="font-display text-xl font-semibold">Nightly Pricing (IDR)</h2>
          <Input
            label="Base nightly rate (whole IDR)"
            name="price"
            type="number"
            min="1"
            step="1"
            defaultValue={prop.price}
            required
          />
          <Button type="submit" disabled={updateProp.isPending}>
            Save rate
          </Button>
        </Panel>
      ) : null}

      {tab === 'staff' && isOwner ? (
        <Panel className="space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold">Co-host Assignments</h2>
            <p className="text-xs text-muted">
              Invite a registered Member by email. Access starts upon acceptance and revokes immediately.
            </p>
          </div>
          <form onSubmit={handleInvite} className="flex flex-wrap items-end gap-3">
            <Input
              label="Member email"
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="member@example.com"
              className="min-w-64 flex-1"
              required
            />
            <Button type="submit" disabled={inviteStaff.isPending}>
              Send invitation
            </Button>
          </form>

          <QueryState
            isLoading={staffQuery.isLoading}
            isError={staffQuery.isError}
            error={staffQuery.error}
            isEmpty={!staffQuery.isLoading && (staffQuery.data?.items || []).length === 0}
            emptyTitle="No active or pending co-hosts"
            emptyDescription="Invite a member above to share calendar and reservation duties."
          >
            <div className="space-y-2">
              {(staffQuery.data?.items || []).map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
                >
                  <div>
                    <strong className="text-sm">{inv.member?.name}</strong>
                    <span className="ml-2 text-xs text-muted">{inv.member?.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge status={inv.status} />
                    <Button
                      variant="destructive"
                      onClick={() => handleRevoke(inv.id)}
                      disabled={revokeStaff.isPending}
                    >
                      {inv.status === 'Pending' ? 'Withdraw' : 'Revoke access'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </QueryState>
        </Panel>
      ) : null}
    </div>
  );
}

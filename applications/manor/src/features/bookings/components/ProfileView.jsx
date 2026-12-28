'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Panel } from '@/components/ui/Panel';
import { ROLE_LABELS, ROUTES } from '@/constants';
import { useUpdateProfileMutation } from '@/features/auth/hooks';
import { useFavorites } from '@/features/catalog/hooks';
import { useAuth } from '@/hooks/useAuth';
import { useNotice } from '@/hooks/useNotice';
import { errorMessageFor } from '@/lib/error-messages';
import { useBookings } from '../hooks';
import { profileFormSchema } from '../schemas';

export function ProfileView() {
  const { user, setAuthUser, signOut } = useAuth();
  const { notify } = useNotice();
  const bookingsQuery = useBookings({ scope: 'personal', limit: 100 });
  const favoritesQuery = useFavorites();
  const updateMutation = useUpdateProfileMutation();

  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState({
    name: user?.name || '',
    location: user?.location || '',
    preference: user?.preference || '',
    bio: user?.bio || '',
  });
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSave(e) {
    e.preventDefault();
    setErrorMsg('');
    const parsed = profileFormSchema.safeParse(values);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Check profile inputs.');
      return;
    }
    try {
      const updated = await updateMutation.mutateAsync(parsed.data);
      setAuthUser(updated);
      setEditing(false);
      notify('Profile updated.');
    } catch (err) {
      setErrorMsg(errorMessageFor(err));
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <Panel className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src="/assets/traveler/avatars/traveler.webp"
            alt=""
            className="h-16 w-16 rounded-full border-2 border-accent object-cover"
          />
          <div>
            <h1 className="font-display text-2xl font-semibold">{user.name}</h1>
            <div className="mt-1 flex items-center gap-2">
              <Badge tone="accent">{ROLE_LABELS[user.role] || user.role}</Badge>
              <span className="text-xs text-muted">{user.location || 'Exploring the realm'}</span>
            </div>
          </div>
        </div>
        <Button variant="secondary" onClick={() => setEditing((v) => !v)}>
          {editing ? 'Close editor' : 'Edit profile'}
        </Button>
      </Panel>

      <div className="flex flex-wrap gap-2">
        <Link
          href={ROUTES.PROFILE}
          className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground"
        >
          Profile
        </Link>
        <Link
          href={ROUTES.INVITATIONS}
          className="inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-4 text-xs font-semibold text-foreground hover:bg-secondary-light"
        >
          Co-host invitations
        </Link>
      </div>

      {editing ? (
        <Panel as="form" onSubmit={handleSave} className="space-y-4">
          <h2 className="font-display text-xl font-semibold">Edit Profile</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              name="name"
              value={values.name}
              onChange={(e) => setValues((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <Input
              label="Location"
              name="location"
              value={values.location}
              onChange={(e) => setValues((p) => ({ ...p, location: e.target.value }))}
            />
          </div>
          <Input
            label="Travel preference"
            name="preference"
            value={values.preference}
            onChange={(e) => setValues((p) => ({ ...p, preference: e.target.value }))}
          />
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            About me
            <textarea
              rows={3}
              value={values.bio}
              onChange={(e) => setValues((p) => ({ ...p, bio: e.target.value }))}
              className="rounded-xl border border-control-border bg-surface p-3 text-sm"
            />
          </label>
          {errorMsg ? (
            <p role="alert" className="text-xs font-semibold text-destructive">
              {errorMsg}
            </p>
          ) : null}
          <Button type="submit" disabled={updateMutation.isPending}>
            Save changes
          </Button>
        </Panel>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <Panel className="space-y-3">
          <h2 className="font-display text-lg font-semibold">Personal Information</h2>
          <p className="text-sm text-muted">{user.bio || 'Add a few words about your travels.'}</p>
          <dl className="space-y-2 border-t border-border pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Email</dt>
              <dd className="font-semibold">{user.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Location</dt>
              <dd className="font-semibold">{user.location || 'Unspecified'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Preference</dt>
              <dd className="font-semibold">{user.preference || 'Open to adventure'}</dd>
            </div>
          </dl>
        </Panel>

        <Panel className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Travel Statistics</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Bookings</dt>
              <dd className="font-bold">{bookingsQuery.data?.pagination?.total || 0}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Saved stays</dt>
              <dd className="font-bold">{favoritesQuery.data?.length || 0}</dd>
            </div>
          </dl>
          <Button variant="secondary" onClick={signOut}>
            Sign out
          </Button>
        </Panel>
      </div>
    </div>
  );
}

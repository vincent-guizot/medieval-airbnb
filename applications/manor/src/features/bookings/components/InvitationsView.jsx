'use client';

import Link from 'next/link';
import { useState } from 'react';
import QueryState from '@/components/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { useNotice } from '@/hooks/useNotice';
import { errorMessageFor } from '@/lib/error-messages';
import { useMyInvitations, useRespondInvitationMutation } from '../hooks';

export function InvitationsView() {
  const [filter, setFilter] = useState('All');
  const { refreshUser } = useAuth();
  const { notify } = useNotice();
  const invitationsQuery = useMyInvitations(filter === 'All' ? '' : filter);
  const respondMutation = useRespondInvitationMutation();

  const items = invitationsQuery.data?.items || [];

  async function handleDecision(id, status) {
    try {
      await respondMutation.mutateAsync({ id, status });
      await refreshUser();
      notify(`Invitation ${status.toLowerCase()}.`);
    } catch (err) {
      notify(errorMessageFor(err));
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Co-host Invitations</h1>
          <p className="text-sm text-muted">
            Review invitations from hosts to help manage availability and guest reservations.
          </p>
        </div>
        <Link
          href={ROUTES.PROFILE}
          className="text-xs font-semibold text-primary hover:underline"
        >
          ← Back to profile
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'Pending', 'Accepted', 'Declined'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`min-h-11 rounded-xl border px-4 text-xs font-semibold ${
              filter === s
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-surface text-foreground'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <QueryState
        isLoading={invitationsQuery.isLoading}
        isError={invitationsQuery.isError}
        error={invitationsQuery.error}
        isEmpty={!invitationsQuery.isLoading && items.length === 0}
        emptyTitle="No invitations in this view"
        emptyDescription="When a Host invites your email address to co-host a property, it will appear here."
        onRetry={invitationsQuery.refetch}
      >
        <div className="space-y-4">
          {items.map((inv) => (
            <Panel key={inv.id} className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {inv.property?.image ? (
                  <img
                    src={inv.property.image}
                    alt={inv.property.name}
                    className="h-16 w-24 rounded-xl object-cover"
                  />
                ) : null}
                <div>
                  <h2 className="font-display text-lg font-semibold">
                    {inv.property?.name || 'Property'}
                  </h2>
                  <p className="text-xs text-muted">
                    Invited by {inv.host?.name || 'Property Host'}
                  </p>
                  <div className="mt-1">
                    <Badge status={inv.status} />
                  </div>
                </div>
              </div>

              {inv.status === 'Pending' ? (
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleDecision(inv.id, 'Accepted')}
                    disabled={respondMutation.isPending}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => handleDecision(inv.id, 'Declined')}
                    disabled={respondMutation.isPending}
                  >
                    Decline
                  </Button>
                </div>
              ) : null}
            </Panel>
          ))}
        </div>
      </QueryState>
    </div>
  );
}

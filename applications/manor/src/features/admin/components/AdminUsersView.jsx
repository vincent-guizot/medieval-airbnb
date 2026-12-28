'use client';

import { useState } from 'react';
import QueryState from '@/components/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { ROLE_LABELS, ROLES } from '@/constants';
import { useNotice } from '@/hooks/useNotice';
import { errorMessageFor } from '@/lib/error-messages';
import { useAdminUserActionMutation, useAdminUsers } from '../hooks';
import { AdminShell } from './AdminShell';

export function AdminUsersView() {
  const { notify } = useNotice();
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');

  const usersQuery = useAdminUsers({ role, q, limit: 50 });
  const actionMutation = useAdminUserActionMutation();
  const items = usersQuery.data?.items || [];

  async function handleAction(user, action) {
    try {
      await actionMutation.mutateAsync({ id: user.id, action });
      notify(`Updated account for ${user.name}.`);
    } catch (err) {
      notify(errorMessageFor(err));
    }
  }

  return (
    <AdminShell
      title="Users & Host Promotion"
      description="Verify accounts, suspend abusive users, or promote active Members to Host."
    >
      <Panel className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, email, or username…"
          className="min-h-11 flex-1 rounded-xl border border-control-border bg-surface px-3.5 text-sm"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          aria-label="Filter role"
          className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
        >
          <option value="">All roles</option>
          {Object.keys(ROLE_LABELS).map((key) => (
            <option key={key} value={key}>
              {ROLE_LABELS[key]}
            </option>
          ))}
        </select>
      </Panel>

      <QueryState
        isLoading={usersQuery.isLoading}
        isError={usersQuery.isError}
        error={usersQuery.error}
        isEmpty={!usersQuery.isLoading && items.length === 0}
        emptyTitle="No users match your filter"
        onRetry={usersQuery.refetch}
      >
        <Panel className="overflow-x-auto p-0">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-border bg-secondary-light text-xs uppercase text-muted">
              <tr>
                <th className="p-3.5">User</th>
                <th className="p-3.5">Email</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Verification</th>
                <th className="p-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((u) => (
                <tr key={u.id}>
                  <td className="p-3.5">
                    <strong className="block">{u.name}</strong>
                    <span className="font-mono text-xs text-muted">@{u.username}</span>
                  </td>
                  <td className="p-3.5">{u.email}</td>
                  <td className="p-3.5">
                    <Badge tone="accent">{ROLE_LABELS[u.role] || u.role}</Badge>
                  </td>
                  <td className="p-3.5">
                    <Badge status={u.status} />
                  </td>
                  <td className="p-3.5">
                    <Badge status={u.verification} />
                  </td>
                  <td className="p-3.5">
                    {u.role === ROLES.ADMIN ? (
                      <span className="text-xs text-muted">Protected</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {!u.verified ? (
                          <Button
                            variant="secondary"
                            onClick={() => handleAction(u, 'verify')}
                            disabled={actionMutation.isPending}
                          >
                            Verify
                          </Button>
                        ) : null}
                        {u.role === ROLES.MEMBER && !u.suspended ? (
                          <Button
                            variant="accent"
                            onClick={() => handleAction(u, 'promote')}
                            disabled={actionMutation.isPending}
                          >
                            Promote to Host
                          </Button>
                        ) : null}
                        <Button
                          variant={u.suspended ? 'primary' : 'destructive'}
                          onClick={() => handleAction(u, 'suspend')}
                          disabled={actionMutation.isPending}
                        >
                          {u.suspended ? 'Restore' : 'Suspend'}
                        </Button>
                      </div>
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

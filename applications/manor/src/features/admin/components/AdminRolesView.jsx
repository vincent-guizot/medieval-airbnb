'use client';

import { Panel } from '@/components/ui/Panel';
import { ROLE_LABELS } from '@/constants';
import { useAdminUsers } from '../hooks';
import { AdminShell } from './AdminShell';

const MATRIX_ROWS = [
  ['Browse & search public stays', 'Yes', 'Yes', 'Yes', 'Yes'],
  ['Book stays (excluding own property)', 'Yes', 'Yes', 'Yes', 'Yes'],
  ['Edit property info, rooms & pricing', '—', 'Owned', '—', '—'],
  ['Manage availability calendar', '—', 'Owned', 'Assigned', '—'],
  ['Check-in & check-out guests', '—', 'Owned', 'Assigned', '—'],
  ['Invite & revoke Co-hosts', '—', 'Owned', '—', '—'],
  ['Moderate listings (Active / Inactive)', 'All', '—', '—', '—'],
  ['Verify, suspend & promote Member -> Host', 'All', '—', '—', '—'],
  ['View /api/monitoring & /api/activities', 'Yes', '—', '—', '—'],
];

export function AdminRolesView() {
  const usersQuery = useAdminUsers({ limit: 100 });
  const users = usersQuery.data?.items || [];

  return (
    <AdminShell
      title="Roles & Permission Matrix"
      description="Server-enforced RBAC rules across ADMIN, HOST, CO_HOST, and MEMBER."
    >
      <div className="grid gap-4 sm:grid-cols-4">
        {Object.entries(ROLE_LABELS).map(([key, label]) => (
          <Panel key={key}>
            <p className="text-xs text-muted">{label}</p>
            <p className="font-display text-2xl font-bold">
              {users.filter((u) => u.role === key).length}
            </p>
          </Panel>
        ))}
      </div>

      <Panel className="overflow-x-auto p-0">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border bg-secondary-light text-xs uppercase text-muted">
            <tr>
              <th className="p-3.5">Capability</th>
              <th className="p-3.5">Admin</th>
              <th className="p-3.5">Host</th>
              <th className="p-3.5">Co-host</th>
              <th className="p-3.5">Member</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {MATRIX_ROWS.map(([cap, ...vals]) => (
              <tr key={cap}>
                <td className="p-3.5 font-medium">{cap}</td>
                {vals.map((v, idx) => (
                  <td key={idx} className="p-3.5 text-xs font-semibold">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </AdminShell>
  );
}

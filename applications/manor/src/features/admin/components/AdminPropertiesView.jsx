'use client';

import { useState } from 'react';
import QueryState from '@/components/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { useManagedProperties, useUpdatePropertyMutation } from '@/features/hosting/hooks';
import { formatMoney } from '@/helpers';
import { useNotice } from '@/hooks/useNotice';
import { errorMessageFor } from '@/lib/error-messages';
import { AdminShell } from './AdminShell';

export function AdminPropertiesView() {
  const { notify } = useNotice();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const propsQuery = useManagedProperties({ q: search, status, limit: 50 });
  const updateMutation = useUpdatePropertyMutation();
  const items = propsQuery.data?.items || [];

  async function handleToggle(prop) {
    const nextStatus = prop.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await updateMutation.mutateAsync({
        slug: prop.slug,
        payload: { status: nextStatus },
      });
      notify(`${prop.name} marked as ${nextStatus}.`);
    } catch (err) {
      notify(errorMessageFor(err));
    }
  }

  return (
    <AdminShell
      title="Properties Moderation"
      description="Inspect accommodation listings across the realm and activate or deactivate listings."
    >
      <Panel className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search property, location, or host…"
          className="min-h-11 flex-1 rounded-xl border border-control-border bg-surface px-3.5 text-sm"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter status"
          className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Draft">Draft</option>
        </select>
      </Panel>

      <QueryState
        isLoading={propsQuery.isLoading}
        isError={propsQuery.isError}
        error={propsQuery.error}
        isEmpty={!propsQuery.isLoading && items.length === 0}
        emptyTitle="No properties match your filter"
        onRetry={propsQuery.refetch}
      >
        <Panel className="overflow-x-auto p-0">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-border bg-secondary-light text-xs uppercase text-muted">
              <tr>
                <th className="p-3.5">Property</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Host</th>
                <th className="p-3.5">Rate</th>
                <th className="p-3.5">Bookings</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((p) => (
                <tr key={p.id}>
                  <td className="p-3.5">
                    <strong className="block">{p.name}</strong>
                    <span className="text-xs text-muted">{p.place}</span>
                  </td>
                  <td className="p-3.5">{p.type}</td>
                  <td className="p-3.5">{p.hostName}</td>
                  <td className="p-3.5 font-semibold">{formatMoney(p.price)}</td>
                  <td className="p-3.5">{p.bookingsCount || 0}</td>
                  <td className="p-3.5">
                    <Badge status={p.status} />
                  </td>
                  <td className="p-3.5">
                    {p.status !== 'Draft' ? (
                      <Button
                        variant={p.status === 'Active' ? 'destructive' : 'primary'}
                        onClick={() => handleToggle(p)}
                        disabled={updateMutation.isPending}
                      >
                        {p.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </Button>
                    ) : (
                      <span className="text-xs text-muted">Draft</span>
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

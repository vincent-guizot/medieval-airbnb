'use client';

import QueryState from '@/components/QueryState';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { useBookings } from '@/features/bookings/hooks';
import { useManagedProperties } from '@/features/hosting/hooks';
import { formatMoney } from '@/helpers';
import { AdminShell } from './AdminShell';

export function AdminReportsView() {
  const propsQuery = useManagedProperties({ limit: 50 });
  const bookingsQuery = useBookings({ scope: 'admin', limit: 100 });

  const properties = [...(propsQuery.data?.items || [])].sort(
    (a, b) => (b.revenue || 0) - (a.revenue || 0),
  );
  const bookings = bookingsQuery.data?.items || [];
  const totalRevenue = bookings.reduce(
    (sum, b) => sum + (b.status === 'Cancelled' ? 0 : b.total),
    0,
  );

  function handleExportCsv() {
    const rows = [
      ['Property', 'Type', 'Location', 'Bookings', 'Revenue_IDR'],
      ...properties.map((p) => [p.name, p.type, p.place, p.bookingsCount || 0, p.revenue || 0]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(','))
      .join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'manor-revenue-report.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <AdminShell
      title="Reports & Analytics"
      description="Explore revenue performance by accommodation and export CSV figures."
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid flex-1 gap-4 sm:grid-cols-3">
          <Panel>
            <p className="text-xs text-muted">Confirmed &amp; Active Revenue</p>
            <p className="font-display text-xl font-bold">{formatMoney(totalRevenue)}</p>
          </Panel>
          <Panel>
            <p className="text-xs text-muted">Completed Stays</p>
            <p className="font-display text-xl font-bold">
              {bookings.filter((b) => b.status === 'Completed').length}
            </p>
          </Panel>
          <Panel>
            <p className="text-xs text-muted">Cancellations</p>
            <p className="font-display text-xl font-bold">
              {bookings.filter((b) => b.status === 'Cancelled').length}
            </p>
          </Panel>
        </div>
        <Button variant="secondary" onClick={handleExportCsv}>
          Export CSV
        </Button>
      </div>

      <QueryState
        isLoading={propsQuery.isLoading}
        isError={propsQuery.isError}
        error={propsQuery.error}
        isEmpty={!propsQuery.isLoading && properties.length === 0}
        onRetry={propsQuery.refetch}
      >
        <Panel className="overflow-x-auto p-0">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-border bg-secondary-light text-xs uppercase text-muted">
              <tr>
                <th className="p-3.5">Property</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Location</th>
                <th className="p-3.5">Bookings</th>
                <th className="p-3.5">Revenue (IDR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {properties.map((p) => (
                <tr key={p.id}>
                  <td className="p-3.5 font-semibold">{p.name}</td>
                  <td className="p-3.5">{p.type}</td>
                  <td className="p-3.5">{p.place}</td>
                  <td className="p-3.5">{p.bookingsCount || 0}</td>
                  <td className="p-3.5 font-bold">{formatMoney(p.revenue || 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </QueryState>
    </AdminShell>
  );
}

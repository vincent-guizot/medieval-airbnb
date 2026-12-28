'use client';

import QueryState from '@/components/QueryState';
import { Badge } from '@/components/ui/Badge';
import { Panel } from '@/components/ui/Panel';
import { formatMoney } from '@/helpers';
import {
  useAdminSettings,
  useObservabilityActivities,
  useObservabilityHealth,
  useObservabilityMonitoring,
} from '../hooks';
import { AdminShell } from './AdminShell';

export function AdminDashboardView() {
  const settingsQuery = useAdminSettings();
  const healthQuery = useObservabilityHealth();
  const monitoringQuery = useObservabilityMonitoring();
  const activitiesQuery = useObservabilityActivities();

  const summary = settingsQuery.data?.summary;
  const health = healthQuery.data;
  const monitoring = monitoringQuery.data;
  const activities = activitiesQuery.data || [];

  return (
    <AdminShell
      title="Admin Dashboard & Observability"
      description="Monitor marketplace KPIs, live Scribe API runtime metrics, database health, and activity feeds."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Panel>
          <p className="text-xs text-muted">Total Bookings</p>
          <p className="font-display text-2xl font-bold">{summary?.bookingsCount ?? '—'}</p>
        </Panel>
        <Panel>
          <p className="text-xs text-muted">Gross Revenue</p>
          <p className="font-display text-2xl font-bold">
            {summary ? formatMoney(summary.revenue, summary.currency) : '—'}
          </p>
        </Panel>
        <Panel>
          <p className="text-xs text-muted">Properties</p>
          <p className="font-display text-2xl font-bold">{summary?.propertiesCount ?? '—'}</p>
        </Panel>
        <Panel>
          <p className="text-xs text-muted">Registered Accounts</p>
          <p className="font-display text-2xl font-bold">{summary?.usersCount ?? '—'}</p>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Live System Monitoring</h2>
            {health ? <Badge status={health.status}>{health.status}</Badge> : null}
          </div>

          <QueryState
            isLoading={monitoringQuery.isLoading}
            isError={monitoringQuery.isError}
            error={monitoringQuery.error}
            onRetry={monitoringQuery.refetch}
          >
            {monitoring ? (
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Application</dt>
                  <dd className="font-mono text-xs font-semibold">{monitoring.application}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Database</dt>
                  <dd className="flex items-center gap-2">
                    <Badge status={monitoring.database.status} />
                    <span className="font-mono text-xs">{monitoring.database.latency} ms</span>
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Node.js Runtime</dt>
                  <dd className="font-mono text-xs">
                    {monitoring.node.version} ({monitoring.node.platform})
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Uptime</dt>
                  <dd className="font-mono text-xs">{monitoring.node.uptime}s</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Heap Used</dt>
                  <dd className="font-mono text-xs">
                    {Math.round((monitoring.memory.heapUsed || 0) / 1024 / 1024)} MB
                  </dd>
                </div>
              </dl>
            ) : null}
          </QueryState>
        </Panel>

        <Panel className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Recent Activity (/api/activities)</h2>
          <QueryState
            isLoading={activitiesQuery.isLoading}
            isError={activitiesQuery.isError}
            error={activitiesQuery.error}
            isEmpty={!activitiesQuery.isLoading && activities.length === 0}
            emptyTitle="No recorded activity yet"
            onRetry={activitiesQuery.refetch}
          >
            <ul className="divide-y divide-border text-sm">
              {activities.slice(0, 8).map((act) => (
                <li key={act.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <strong className="font-mono text-xs">{act.title}</strong>
                    <p className="text-xs text-muted">{act.description}</p>
                  </div>
                  <span className="font-mono text-xs text-muted">
                    {new Date(act.createdAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          </QueryState>
        </Panel>
      </div>
    </AdminShell>
  );
}

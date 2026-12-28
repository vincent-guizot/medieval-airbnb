'use client';

import QueryState from '@/components/QueryState';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Panel } from '@/components/ui/Panel';
import { useNotice } from '@/hooks/useNotice';
import { errorMessageFor } from '@/lib/error-messages';
import { useAdminSettings, useUpdateAdminSettingsMutation } from '../hooks';
import { settingsFormSchema } from '../schemas';
import { AdminShell } from './AdminShell';

export function AdminSettingsView() {
  const { notify } = useNotice();
  const settingsQuery = useAdminSettings();
  const updateMutation = useUpdateAdminSettingsMutation();

  const settings = settingsQuery.data?.settings;

  async function handleSave(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const raw = {
      name: fd.get('name'),
      tagline: fd.get('tagline'),
      description: fd.get('description'),
      timezone: fd.get('timezone'),
      format: fd.get('format'),
      density: fd.get('density'),
      notifications: fd.get('notifications') === 'on',
    };
    const parsed = settingsFormSchema.safeParse(raw);
    if (!parsed.success) {
      notify(parsed.error.issues[0]?.message || 'Check settings inputs.');
      return;
    }
    try {
      await updateMutation.mutateAsync(parsed.data);
      notify('Platform settings saved to PostgreSQL.');
    } catch (err) {
      notify(errorMessageFor(err));
    }
  }

  async function handleReset() {
    try {
      await updateMutation.mutateAsync({ resetDefaults: true });
      notify('Default settings restored.');
    } catch (err) {
      notify(errorMessageFor(err));
    }
  }

  return (
    <AdminShell
      title="System Settings"
      description="Configure persisted platform identity, regional formats, and table density."
    >
      <QueryState
        isLoading={settingsQuery.isLoading}
        isError={settingsQuery.isError}
        error={settingsQuery.error}
        onRetry={settingsQuery.refetch}
      >
        {settings ? (
          <Panel as="form" onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Application name" name="name" defaultValue={settings.name} required />
              <Input label="Tagline" name="tagline" defaultValue={settings.tagline} />
            </div>

            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Description
              <textarea
                name="description"
                rows={3}
                defaultValue={settings.description}
                className="rounded-xl border border-control-border bg-surface p-3 text-sm"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Time zone
                <select
                  name="timezone"
                  defaultValue={settings.timezone}
                  className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
                >
                  <option value="Asia/Jakarta">Jakarta (UTC+7)</option>
                  <option value="UTC">UTC</option>
                  <option value="Europe/London">London</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Date format
                <select
                  name="format"
                  defaultValue={settings.format}
                  className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
                >
                  <option value="day">12 Jul 2026</option>
                  <option value="month">Jul 12, 2026</option>
                  <option value="iso">2026-07-12</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Table density
                <select
                  name="density"
                  defaultValue={settings.density}
                  className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm"
                >
                  <option value="comfortable">Comfortable</option>
                  <option value="compact">Compact</option>
                </select>
              </label>
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                name="notifications"
                defaultChecked={Boolean(settings.notifications)}
              />
              Enable recent activity feed shortcut
            </label>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" disabled={updateMutation.isPending}>
                Save changes
              </Button>
              <Button
                variant="secondary"
                onClick={handleReset}
                disabled={updateMutation.isPending}
              >
                Reset defaults
              </Button>
            </div>
          </Panel>
        ) : null}
      </QueryState>
    </AdminShell>
  );
}

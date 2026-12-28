'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { ROUTES } from '@/constants';
import { buildQueryString, localDay } from '@/helpers';
import { searchFormSchema } from '../schemas';

export function SearchBar({ initialValues = {} }) {
  const router = useRouter();
  const [values, setValues] = useState({
    q: initialValues.q || '',
    checkIn: initialValues.checkIn || '',
    checkOut: initialValues.checkOut || '',
    guests: Number(initialValues.guests || 2),
  });
  const [error, setError] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const parsed = searchFormSchema.safeParse(values);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Check your search inputs.');
      return;
    }
    router.push(`${ROUTES.SEARCH}${buildQueryString(parsed.data)}`);
  }

  return (
    <Panel as="form" onSubmit={handleSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
        <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
          Destination
          <input
            name="q"
            value={values.q}
            onChange={handleChange}
            placeholder="Ravenford, Lake Avelon, Castle…"
            className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm text-foreground"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
          Check-in
          <input
            type="date"
            name="checkIn"
            min={localDay(0)}
            value={values.checkIn}
            onChange={handleChange}
            className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm text-foreground"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
          Check-out
          <input
            type="date"
            name="checkOut"
            min={values.checkIn || localDay(1)}
            value={values.checkOut}
            onChange={handleChange}
            className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm text-foreground"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
          Guests
          <select
            name="guests"
            value={values.guests}
            onChange={handleChange}
            className="min-h-11 rounded-xl border border-control-border bg-surface px-3 text-sm text-foreground"
          >
            {Array.from({ length: 8 }, (_, idx) => idx + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'guest' : 'guests'}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" className="w-full">
          Search stays
        </Button>
      </div>
      {error ? (
        <p role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </p>
      ) : null}
    </Panel>
  );
}

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/Badge';
import { ROUTES } from '@/constants';
import { buildQueryString, formatMoney } from '@/helpers';
import { useAuth } from '@/hooks/useAuth';
import { useNotice } from '@/hooks/useNotice';
import { useToggleFavoriteMutation } from '../hooks';

export function StayCard({ stay, query = {}, badge = '', isSaved = false }) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { notify } = useNotice();
  const toggleFav = useToggleFavoriteMutation();

  const detailHref = `${ROUTES.STAY_DETAIL(stay.slug)}${buildQueryString({
    checkIn: query.checkIn,
    checkOut: query.checkOut,
    guests: query.guests,
  })}`;

  async function handleFavorite(event) {
    event.preventDefault();
    if (!isAuthenticated) {
      router.push(`${ROUTES.LOGIN}?next=${encodeURIComponent(ROUTES.STAY_DETAIL(stay.slug))}`);
      return;
    }
    try {
      await toggleFav.mutateAsync({ propertyId: stay.slug, isSaved });
      notify(isSaved ? 'Removed from saved stays.' : 'Saved to your stays.');
    } catch {
      notify('Unable to update saved stays.');
    }
  }

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition hover:shadow-md">
      <Link href={detailHref} className="block">
        <div className="aspect-video w-full overflow-hidden bg-secondary">
          <img
            src={stay.image}
            alt={stay.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </div>
        <div className="space-y-1.5 p-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>
              {stay.place} · {stay.type}
            </span>
            <span className="font-semibold text-foreground">★ {Number(stay.rating).toFixed(1)}</span>
          </div>
          <h3 className="font-display text-lg font-semibold text-foreground">{stay.name}</h3>
          <p className="text-sm text-foreground">
            <strong className="font-bold">{formatMoney(stay.price, stay.currency)}</strong>{' '}
            <span className="text-xs text-muted">/ night</span>
          </p>
        </div>
      </Link>

      {badge ? (
        <div className="pointer-events-none absolute left-3 top-3">
          <Badge tone="accent">{badge}</Badge>
        </div>
      ) : null}

      <button
        type="button"
        onClick={handleFavorite}
        aria-label={`${isSaved ? 'Unsave' : 'Save'} ${stay.name}`}
        aria-pressed={isSaved}
        className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface/90 text-lg text-foreground shadow-sm hover:bg-secondary"
      >
        {isSaved ? '♥' : '♡'}
      </button>
    </article>
  );
}

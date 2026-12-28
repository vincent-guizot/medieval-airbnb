'use client';

import Link from 'next/link';
import { errorMessageFor } from '@/lib/error-messages';

export function QueryState({
  isLoading = false,
  isError = false,
  error = null,
  isEmpty = false,
  loadingText = 'Loading records from the realm…',
  emptyTitle = 'No items found',
  emptyDescription = 'Try adjusting your filters or explore available stays.',
  emptyActionLabel = '',
  emptyActionHref = '',
  onRetry = null,
  children,
}) {
  if (isLoading) {
    return (
      <div
        role="status"
        aria-busy="true"
        className="rounded-2xl border border-border bg-surface p-8 text-center shadow-sm"
      >
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
        <p className="text-sm font-medium text-muted">{loadingText}</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-destructive bg-destructive-light p-6 text-foreground shadow-sm"
      >
        <h3 className="font-display text-lg font-semibold text-foreground">
          Unable to load data
        </h3>
        <p className="mt-1 text-sm text-foreground">
          {errorMessageFor(error, 'An unexpected error occurred while contacting Scribe API.')}
        </p>
        {typeof onRetry === 'function' ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Try again
          </button>
        ) : null}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
        <h3 className="font-display text-xl font-semibold text-foreground">{emptyTitle}</h3>
        {emptyDescription ? (
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">{emptyDescription}</p>
        ) : null}
        {emptyActionLabel && emptyActionHref ? (
          <Link
            href={emptyActionHref}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            {emptyActionLabel}
          </Link>
        ) : null}
      </div>
    );
  }

  return children ?? null;
}

export default QueryState;

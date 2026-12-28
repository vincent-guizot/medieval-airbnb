import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import QueryState from '@/components/QueryState';
import { Badge } from '@/components/ui/Badge';
import { formatMoney } from '@/helpers';
import { ApiError } from '@/services/api';

afterEach(() => {
  cleanup();
});

describe('QueryState and UI primitives', () => {
  it('renders loading, empty, error with retry callback, and content states', () => {
    const { rerender } = render(<QueryState isLoading loadingText="Loading inns…" />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading inns…');

    const onRetry = vi.fn();
    rerender(
      <QueryState
        isError
        error={new ApiError({ code: 'FORBIDDEN', message: 'Insufficient role permissions' })}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Insufficient role permissions');
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <QueryState
        isEmpty
        emptyTitle="No medieval stays found"
        emptyDescription="Broaden your filters."
        emptyActionLabel="Explore stays"
        emptyActionHref="/search"
      />,
    );
    expect(screen.getByText('No medieval stays found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /explore stays/i })).toHaveAttribute('href', '/search');

    rerender(
      <QueryState>
        <div>Stonebridge Inn · {formatMoney(950000)}</div>
      </QueryState>,
    );
    expect(screen.getByText('Stonebridge Inn · Rp 950,000')).toBeInTheDocument();
  });

  it('renders semantic status badge text clearly', () => {
    render(<Badge status="Confirmed" />);
    expect(screen.getByText('Confirmed')).toBeInTheDocument();
  });
});

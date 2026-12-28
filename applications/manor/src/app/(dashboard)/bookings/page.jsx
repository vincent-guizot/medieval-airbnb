import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { BookingsListView } from '@/features/bookings';

export default function BookingsPage() {
  return (
    <ProtectedBoundary>
      <BookingsListView />
    </ProtectedBoundary>
  );
}

import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { BookingDetailView } from '@/features/bookings';

export default async function BookingDetailPage({ params }) {
  const { ref } = await params;
  return (
    <ProtectedBoundary>
      <BookingDetailView referenceCode={ref} />
    </ProtectedBoundary>
  );
}

import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { InvitationsView } from '@/features/bookings';

export default function InvitationsPage() {
  return (
    <ProtectedBoundary>
      <InvitationsView />
    </ProtectedBoundary>
  );
}

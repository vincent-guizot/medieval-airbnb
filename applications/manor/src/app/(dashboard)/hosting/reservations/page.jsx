import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { ROLES } from '@/constants';
import { HostingReservationsView } from '@/features/hosting';

export default function HostingReservationsPage() {
  return (
    <ProtectedBoundary allowedRoles={[ROLES.HOST, ROLES.CO_HOST, ROLES.ADMIN]}>
      <HostingReservationsView />
    </ProtectedBoundary>
  );
}

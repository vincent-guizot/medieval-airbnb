import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { ROLES } from '@/constants';
import { AdminBookingsView } from '@/features/admin';

export default function AdminBookingsPage() {
  return (
    <ProtectedBoundary allowedRoles={[ROLES.ADMIN]}>
      <AdminBookingsView />
    </ProtectedBoundary>
  );
}

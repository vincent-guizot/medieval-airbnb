import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { ROLES } from '@/constants';
import { AdminDashboardView } from '@/features/admin';

export default function AdminDashboardPage() {
  return (
    <ProtectedBoundary allowedRoles={[ROLES.ADMIN]}>
      <AdminDashboardView />
    </ProtectedBoundary>
  );
}

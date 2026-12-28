import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { ROLES } from '@/constants';
import { AdminReportsView } from '@/features/admin';

export default function AdminReportsPage() {
  return (
    <ProtectedBoundary allowedRoles={[ROLES.ADMIN]}>
      <AdminReportsView />
    </ProtectedBoundary>
  );
}

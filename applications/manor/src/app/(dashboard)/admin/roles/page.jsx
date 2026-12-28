import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { ROLES } from '@/constants';
import { AdminRolesView } from '@/features/admin';

export default function AdminRolesPage() {
  return (
    <ProtectedBoundary allowedRoles={[ROLES.ADMIN]}>
      <AdminRolesView />
    </ProtectedBoundary>
  );
}

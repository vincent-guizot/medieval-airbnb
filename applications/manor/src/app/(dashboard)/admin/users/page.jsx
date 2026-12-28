import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { ROLES } from '@/constants';
import { AdminUsersView } from '@/features/admin';

export default function AdminUsersPage() {
  return (
    <ProtectedBoundary allowedRoles={[ROLES.ADMIN]}>
      <AdminUsersView />
    </ProtectedBoundary>
  );
}

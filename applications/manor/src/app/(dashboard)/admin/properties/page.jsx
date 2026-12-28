import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { ROLES } from '@/constants';
import { AdminPropertiesView } from '@/features/admin';

export default function AdminPropertiesPage() {
  return (
    <ProtectedBoundary allowedRoles={[ROLES.ADMIN]}>
      <AdminPropertiesView />
    </ProtectedBoundary>
  );
}

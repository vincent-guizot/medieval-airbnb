import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { ROLES } from '@/constants';
import { AdminSettingsView } from '@/features/admin';

export default function AdminSettingsPage() {
  return (
    <ProtectedBoundary allowedRoles={[ROLES.ADMIN]}>
      <AdminSettingsView />
    </ProtectedBoundary>
  );
}

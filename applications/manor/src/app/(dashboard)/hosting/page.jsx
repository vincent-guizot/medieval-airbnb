import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { ROLES } from '@/constants';
import { HostingDashboardView } from '@/features/hosting';

export default function HostingDashboardPage() {
  return (
    <ProtectedBoundary allowedRoles={[ROLES.HOST, ROLES.CO_HOST, ROLES.ADMIN]}>
      <HostingDashboardView />
    </ProtectedBoundary>
  );
}

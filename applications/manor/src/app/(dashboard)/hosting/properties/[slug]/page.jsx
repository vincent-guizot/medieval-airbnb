import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { ROLES } from '@/constants';
import { HostingPropertyView } from '@/features/hosting';

export default async function HostingPropertyPage({ params }) {
  const { slug } = await params;
  return (
    <ProtectedBoundary allowedRoles={[ROLES.HOST, ROLES.CO_HOST, ROLES.ADMIN]}>
      <HostingPropertyView slug={slug} />
    </ProtectedBoundary>
  );
}

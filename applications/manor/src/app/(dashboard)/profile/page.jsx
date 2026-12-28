import { ProtectedBoundary } from '@/components/layout/ProtectedBoundary';
import { ProfileView } from '@/features/bookings';

export default function ProfilePage() {
  return (
    <ProtectedBoundary>
      <ProfileView />
    </ProtectedBoundary>
  );
}

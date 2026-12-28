import QueryState from '@/components/QueryState';
import { ROUTES } from '@/constants';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <QueryState
        isEmpty
        emptyTitle="404 · Chamber Not Found"
        emptyDescription="The path you followed leads beyond the borders of the realm."
        emptyActionLabel="Return to Manor Home"
        emptyActionHref={ROUTES.HOME}
      />
    </div>
  );
}

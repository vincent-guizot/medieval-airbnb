'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ROUTES } from '@/constants';

const NAV_ITEMS = [
  { href: ROUTES.ADMIN, label: 'Dashboard & Monitoring', icon: '⌂' },
  { href: ROUTES.ADMIN_PROPERTIES, label: 'Properties', icon: '▤' },
  { href: ROUTES.ADMIN_BOOKINGS, label: 'Bookings', icon: '▦' },
  { href: ROUTES.ADMIN_USERS, label: 'Users', icon: '♧' },
  { href: ROUTES.ADMIN_ROLES, label: 'Roles & Permissions', icon: '♕' },
  { href: ROUTES.ADMIN_REPORTS, label: 'Reports & Analytics', icon: '▥' },
  { href: ROUTES.ADMIN_SETTINGS, label: 'Settings', icon: '⚙' },
];

export function AdminShell({ title, description, children }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-5">
      <aside className="space-y-2 rounded-2xl border border-border bg-surface p-4 lg:col-span-1 lg:h-fit">
        <p className="px-2 text-xs font-bold uppercase tracking-wider text-primary">
          ♛ Admin Citadel
        </p>
        <nav aria-label="Admin navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-semibold transition ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground hover:bg-secondary-light'
                }`}
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="space-y-6 lg:col-span-4">
        <div className="manor-castle-banner rounded-2xl border border-border p-5">
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">{title}</h1>
          {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
        </div>
        {children}
      </div>
    </div>
  );
}

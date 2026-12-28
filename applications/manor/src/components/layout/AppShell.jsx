'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ROLES, ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';

export function AppShell({ children }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isAdminRoute = pathname?.startsWith('/admin');
  const canHost =
    user && [ROLES.HOST, ROLES.CO_HOST, ROLES.ADMIN].includes(user.role);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex min-h-18 max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <Link href={ROUTES.HOME} className="flex items-center gap-2.5">
            <img
              src="/brand/manor-wood.png"
              alt="Manor emblem"
              className="h-12 w-12 object-contain"
            />
            <div className="leading-tight">
              <span className="font-wordmark block text-2xl tracking-wide text-foreground">
                Manor
              </span>
              <span className="block text-xs font-medium text-muted">
                Medieval AirBnB
              </span>
            </div>
          </Link>

          <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-5 text-sm font-semibold">
            <Link href={ROUTES.SEARCH} className="text-foreground hover:text-primary">
              Explore Stays
            </Link>
            <Link href={`${ROUTES.SEARCH}?saved=1`} className="text-foreground hover:text-primary">
              Saved
            </Link>
            {user ? (
              <Link href={ROUTES.BOOKINGS} className="text-foreground hover:text-primary">
                My Bookings
              </Link>
            ) : null}
            {canHost ? (
              <Link href={ROUTES.HOSTING} className="text-foreground hover:text-primary">
                Hosting Area
              </Link>
            ) : null}
            {user?.role === ROLES.ADMIN ? (
              <Link href={ROUTES.ADMIN} className="text-foreground hover:text-primary">
                Admin Panel
              </Link>
            ) : null}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-secondary px-3 text-xs font-semibold text-secondary-foreground hover:bg-secondary-hover"
            >
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>

            {user ? (
              <>
                <Link
                  href={ROUTES.PROFILE}
                  className="inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-3.5 text-sm font-semibold text-foreground hover:bg-secondary-light"
                >
                  {user.name.split(' ')[0]} · {user.role}
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex min-h-11 items-center rounded-xl bg-secondary px-3.5 text-sm font-semibold text-secondary-foreground hover:bg-secondary-hover"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href={ROUTES.LOGIN}
                  className="inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-foreground hover:bg-secondary-light"
                >
                  Login
                </Link>
                <Link
                  href={ROUTES.REGISTER}
                  className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>

      {!isAdminRoute ? (
        <footer className="border-t border-border bg-surface text-foreground">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2">
                <img src="/brand/manor-wood.png" alt="" className="h-10 w-10 object-contain" />
                <span className="font-wordmark text-xl">Manor</span>
              </div>
              <p className="mt-2 text-xs text-muted">
                Your gateway to extraordinary inns, castles, villas and woodland cabins across the realm.
              </p>
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold">Explore</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-muted">
                <li><Link href={ROUTES.SEARCH}>All stays</Link></li>
                <li><Link href={`${ROUTES.SEARCH}?type=Castle`}>Castles</Link></li>
                <li><Link href={`${ROUTES.SEARCH}?type=Inn`}>Historic Inns</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold">Traveler</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-muted">
                <li><Link href={ROUTES.BOOKINGS}>My bookings</Link></li>
                <li><Link href={ROUTES.INVITATIONS}>Co-host invitations</Link></li>
                <li><Link href={ROUTES.PROFILE}>Account profile</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold">Transparent &amp; Verified</h3>
              <p className="mt-2 text-xs text-muted">
                Prices in whole Indonesian Rupiah (IDR). Powered by Scribe Express API &amp; PostgreSQL 17.
              </p>
            </div>
          </div>
          <div className="border-t border-border py-4 text-center text-xs text-muted">
            © {new Date().getFullYear()} Manor · Medieval AirBnB. All rights reserved.
          </div>
        </footer>
      ) : null}
    </div>
  );
}

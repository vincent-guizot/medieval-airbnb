import { AppShell } from '@/components/layout/AppShell';
import { Providers } from '@/components/layout/Providers';
import './globals.css';

export const metadata = {
  title: 'Manor · Medieval AirBnB',
  description: 'Marketplace for historic inns, villas, woodland cabins and grand castles.',
  icons: {
    icon: '/brand/manor-wood.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}

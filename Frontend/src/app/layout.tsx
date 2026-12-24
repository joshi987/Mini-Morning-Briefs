import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import { NavLinks } from '@/components/NavLinks';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Mini Morning Brief',
  description: 'Fact-only end-of-day stock brief for your watchlist.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-screen">
        <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900 shadow-sm">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
            <Link href="/" className="text-base font-bold tracking-tight text-white sm:text-lg">
              Mini Morning Brief
            </Link>
            <NavLinks />
          </div>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">{children}</main>
      </body>
    </html>
  );
}

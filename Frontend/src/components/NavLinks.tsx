'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/', label: 'Brief' },
  { href: '/watchlist', label: 'Watchlist' },
];

export function NavLinks() {
  const pathname = usePathname();
  const activeIndex = pathname.startsWith('/watchlist') ? 1 : 0;

  return (
    <nav
      aria-label="Main"
      className="relative inline-grid grid-cols-2 rounded-xl bg-slate-800 p-1"
    >
      {/* Sliding active pill */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm transition-transform duration-300 ease-out ${
          activeIndex === 1 ? 'translate-x-full' : 'translate-x-0'
        }`}
      />

      {NAV_ITEMS.map((item, idx) => {
        const isActive = idx === activeIndex;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={`relative z-10 rounded-lg px-5 py-1.5 text-center text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-1 focus-visible:ring-offset-slate-900 ${
              isActive ? 'text-slate-900' : 'text-slate-300 hover:text-white'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

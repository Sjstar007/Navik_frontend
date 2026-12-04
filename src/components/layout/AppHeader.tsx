'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass } from 'lucide-react';
import { publicEnv } from '@/lib/env';
import { MobileNav, type NavLinkItem } from './MobileNav';

const PRIMARY_NAV_LINKS: NavLinkItem[] = [
  { href: '/updates', label: 'Latest Updates' },
  { href: '/jobs', label: 'Jobs' },
  { href: '/exams', label: 'Exams' },
  { href: '/admit-cards', label: 'Admit Cards' },
  { href: '/results', label: 'Results' },
  { href: '/scholarships', label: 'Scholarships' },
  { href: '/schemes', label: 'Schemes' },
  { href: '/how-we-verify', label: 'How We Verify' },
];

export function AppHeader() {
  const pathname = usePathname();
  const appName = publicEnv.NEXT_PUBLIC_APP_NAME;

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="border-b border-slate-100 bg-slate-50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs text-slate-700">
          <span>
            <strong>Independent Information Platform</strong> — not a government website
          </span>
          <Link
            href="/contact"
            className="font-medium text-blue-800 underline decoration-blue-300 underline-offset-2 hover:text-blue-950"
          >
            Report a correction
          </Link>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 rounded-lg pr-2 text-slate-950 hover:text-blue-800"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-bold tracking-tight">{appName}</span>
            <span className="text-[11px] font-medium text-slate-600">Public Opportunity Guide</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {PRIMARY_NAV_LINKS.map((link) => {
              const isCurrent =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`inline-flex min-h-10 items-center rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
                      isCurrent
                        ? 'bg-blue-50 font-semibold text-blue-900 underline decoration-blue-700 decoration-2 underline-offset-4'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <MobileNav links={PRIMARY_NAV_LINKS} appName={appName} />
      </div>
    </header>
  );
}

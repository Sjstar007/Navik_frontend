'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass } from 'lucide-react';
import { publicEnv } from '@/lib/env';
import { MobileNav, type NavLinkItem } from './MobileNav';

const PRIMARY_NAV_LINKS: NavLinkItem[] = [
  { href: '/#select-exam', label: 'Select Exam' },
  { href: '/search', label: 'Search Exams' },
  { href: '/authorities', label: 'Authorities' },
  { href: '/how-we-verify', label: 'How We Verify' },
];

export function AppHeader() {
  const pathname = usePathname();
  const appName = publicEnv.NEXT_PUBLIC_APP_NAME;

  return (
    <header className="border-b border-hairline bg-card">
      <div className="border-b border-hairline bg-canvas">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] text-ink-secondary sm:px-6">
          <span>
            <strong className="font-semibold text-ink">Independent Exam Discovery Platform</strong>{' '}
            — not a government website
          </span>
          <Link
            href="/contact"
            className="font-medium text-ink underline decoration-ink-muted/50 underline-offset-2 transition-colors hover:text-ember-text hover:decoration-ember"
          >
            Report a correction
          </Link>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-2.5 rounded-lg pr-2 text-ink transition-opacity hover:opacity-85"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-ember text-ink shadow-2xs">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-tight">{appName}</span>
            <span className="mt-0.5 text-[10px] font-medium tracking-wide text-ink-muted">
              Verified Exam Directory
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {PRIMARY_NAV_LINKS.map((link) => {
              const isCurrent =
                link.href === '/#select-exam' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`inline-flex min-h-9 items-center rounded-lg px-3 py-1.5 text-sm transition-colors ${
                      isCurrent
                        ? 'bg-raised font-semibold text-ink'
                        : 'font-medium text-ink-secondary hover:bg-subtle hover:text-ink'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/contact"
            className="hidden min-h-9 items-center rounded-full border border-control bg-card px-4 text-xs font-semibold text-ink transition-colors hover:border-ember/50 hover:bg-subtle lg:inline-flex"
          >
            Report Issue
          </Link>
          <MobileNav links={PRIMARY_NAV_LINKS} appName={appName} />
        </div>
      </div>
    </header>
  );
}

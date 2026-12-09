'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { CivicHeader, CivicFooter } from './CivicFrame';

export function SiteFrame({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const isVaultConsole = pathname === '/vault' || pathname.startsWith('/vault/');

  if (isVaultConsole) {
    return <main className="min-h-screen w-full flex-1">{children}</main>;
  }

  const fullWidth =
    pathname === '/' ||
    pathname === '/opportunities' ||
    pathname === '/discover' ||
    pathname === '/past-papers' ||
    pathname.startsWith('/opportunities/') ||
    pathname === '/authorities' ||
    pathname.startsWith('/authorities/') ||
    pathname.startsWith('/exams/') ||
    pathname === '/how-we-verify';

  return (
    <div className="civic-frame flex min-h-screen flex-1 flex-col bg-cream font-body text-light-on-surface">
      <a href="#main-heading" className="skip-link visually-hidden">
        Skip to main content
      </a>
      <CivicHeader opportunitiesActive={pathname === '/' || pathname === '/opportunities'} />
      <main
        id="top"
        className={
          fullWidth
            ? 'flex-1'
            : 'mx-auto w-full max-w-[1200px] flex-1 px-gutter-md py-gutter-xl md:px-page-margin'
        }
      >
        {children}
      </main>
      <CivicFooter />
    </div>
  );
}

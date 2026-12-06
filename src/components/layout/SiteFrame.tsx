'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { AppHeader } from '@/components/layout/AppHeader';
import { Footer } from '@/components/layout/Footer';

export function SiteFrame({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const isVaultConsole = pathname === '/vault' || pathname.startsWith('/vault/');

  if (isVaultConsole) {
    return <main className="min-h-screen w-full flex-1">{children}</main>;
  }

  return (
    <>
      <a href="#main-heading" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <AppHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>

      <Footer />
    </>
  );
}

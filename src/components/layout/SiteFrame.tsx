'use client';

import { Suspense, type ReactNode } from 'react';
import { localeForPath, localizedPath, translate } from '@/lib/localization';
import { LanguageSwitch } from './LanguageSwitch';
import { usePathname } from 'next/navigation';
import { CivicHeader, CivicFooter } from './CivicFrame';

export function SiteFrame({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const isVaultConsole = pathname === '/vault' || pathname.startsWith('/vault/');

  if (isVaultConsole) {
    return <main className="min-h-screen w-full flex-1">{children}</main>;
  }

  const locale = localeForPath(pathname);
  const publicPath = localizedPath(pathname, 'en');
  const fullWidth =
    publicPath === '/' ||
    publicPath === '/opportunities' ||
    pathname === '/discover' ||
    pathname === '/past-papers' ||
    publicPath.startsWith('/opportunities/') ||
    publicPath === '/authorities' ||
    publicPath.startsWith('/authorities/') ||
    pathname.startsWith('/exams/') ||
    pathname === '/how-we-verify';

  return (
    <div
      lang={locale}
      className="civic-frame flex min-h-screen flex-1 flex-col bg-cream font-body text-light-on-surface"
    >
      <a href="#main-heading" className="skip-link visually-hidden">
        {translate(locale, 'Skip to main content')}
      </a>
      <CivicHeader
        locale={locale}
        opportunitiesActive={publicPath === '/' || publicPath === '/opportunities'}
        languageSwitch={
          <Suspense fallback={null}>
            <LanguageSwitch pathname={pathname} locale={locale} />
          </Suspense>
        }
      />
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
      <CivicFooter locale={locale} />
    </div>
  );
}

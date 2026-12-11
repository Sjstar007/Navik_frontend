'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { localizedPath, type Locale } from '@/lib/localization';

export function LanguageSwitch({ pathname, locale }: { pathname: string; locale: Locale }) {
  const search = useSearchParams();
  const targetLocale = locale === 'hi' ? 'en' : 'hi';
  const target = localizedPath(pathname, targetLocale);
  if (target === pathname) return null;
  const query = search.toString();

  return (
    <Link
      href={query ? `${target}?${query}` : target}
      lang={targetLocale}
      hrefLang={targetLocale}
      className="inline-flex min-h-10 shrink-0 items-center rounded-stitch border border-light-outline-variant px-2.5 text-sm font-semibold hover:bg-light-surface-container"
    >
      {targetLocale === 'hi' ? 'हिंदी' : 'English'}
    </Link>
  );
}

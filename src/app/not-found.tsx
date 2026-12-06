import type { Metadata } from 'next';
import Link from 'next/link';
import { GlobalSearch } from '@/components/search/GlobalSearch';

export const metadata: Metadata = {
  title: '404 — Page Not Found',
  description: 'The requested page could not be found on AvsarPath.',
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-2xl space-y-6 rounded-xl border border-hairline bg-card p-8 text-center">
      <p className="text-xs font-semibold uppercase tracking-wide text-ember-text">404</p>
      <h1 id="main-heading" tabIndex={-1} className="text-2xl font-bold text-ink sm:text-3xl">
        Page not found
      </h1>
      <p className="text-sm text-ink-secondary">
        The opportunity or page you requested could not be found or has moved. Search below or
        browse our category hubs.
      </p>

      <div className="pt-2 text-left">
        <GlobalSearch inputId="not-found-search" />
      </div>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-lg bg-ember px-5 text-sm font-semibold text-ink hover:bg-ember-hover"
        >
          Back to Home
        </Link>
        <Link
          href="/updates"
          className="inline-flex min-h-11 items-center rounded-lg border border-control bg-card px-5 text-sm font-semibold text-ink hover:bg-subtle"
        >
          Latest Updates
        </Link>
      </div>
    </section>
  );
}

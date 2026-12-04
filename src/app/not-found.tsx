import Link from 'next/link';
import { GlobalSearch } from '@/components/search/GlobalSearch';

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-2xl space-y-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">404</p>
      <h1 id="main-heading" tabIndex={-1} className="text-2xl font-bold text-slate-900 sm:text-3xl">
        Page not found
      </h1>
      <p className="text-sm text-slate-600">
        The opportunity or page you requested could not be found or has moved. Search below or
        browse our category hubs.
      </p>

      <div className="pt-2 text-left">
        <GlobalSearch inputId="not-found-search" />
      </div>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Back to Home
        </Link>
        <Link
          href="/updates"
          className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          Latest Updates
        </Link>
      </div>
    </section>
  );
}

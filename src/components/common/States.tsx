import Link from 'next/link';
import { AlertCircle, SearchX } from 'lucide-react';

export function SkeletonList({ count = 4 }: { count?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading opportunities" className="space-y-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse rounded-xl border border-slate-200 bg-white p-5">
          <div className="h-4 w-28 rounded bg-slate-200" />
          <div className="mt-3 h-5 w-3/4 rounded bg-slate-200" />
          <div className="mt-3 flex gap-3">
            <div className="h-4 w-24 rounded bg-slate-100" />
            <div className="h-4 w-32 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title?: string;
  description?: string;
  resetHref?: string;
}

export function EmptyState({
  title = 'No matching opportunities found',
  description = 'Try clearing some filters, checking spelling, or browsing one of our main categories.',
  resetHref = '/updates',
}: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
      <SearchX className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
      <h2 className="mt-3 text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">{description}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link
          href="/updates"
          className="inline-flex min-h-11 items-center rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Browse Latest Updates
        </Link>
        {resetHref && resetHref !== '/updates' ? (
          <Link
            href={resetHref}
            className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Clear Filters
          </Link>
        ) : (
          <Link
            href="/jobs"
            className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Explore Jobs Hub
          </Link>
        )}
      </div>
    </div>
  );
}

interface ErrorStateProps {
  message?: string;
  retryHref?: string;
}

export function ErrorState({
  message = 'Unable to load opportunity data at the moment.',
  retryHref,
}: ErrorStateProps) {
  return (
    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-950">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
        <div>
          <h2 className="text-base font-semibold">Service Temporarily Unavailable</h2>
          <p className="mt-1 text-sm text-rose-900">{message}</p>
          {retryHref ? (
            <Link
              href={retryHref}
              className="mt-3 inline-flex min-h-10 items-center rounded-lg border border-rose-300 bg-white px-3.5 text-sm font-semibold text-rose-900 hover:bg-rose-100"
            >
              Try Again
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}

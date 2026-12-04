import Link from 'next/link';
import { Search } from 'lucide-react';

interface GlobalSearchProps {
  defaultQuery?: string;
  showSuggestions?: boolean;
  inputId?: string;
}

const QUICK_SEARCHES = [
  { label: 'SSC CGL', href: '/search?q=SSC+CGL' },
  { label: 'IBPS PO', href: '/search?q=IBPS+PO' },
  { label: 'RRB NTPC', href: '/search?q=RRB+NTPC' },
  { label: 'Rajasthan RAS', href: '/search?q=RAS' },
  { label: 'Haryana CET', href: '/search?q=CET' },
];

export function GlobalSearch({
  defaultQuery = '',
  showSuggestions = false,
  inputId = 'global-search-input',
}: GlobalSearchProps) {
  return (
    <div role="search">
      <form action="/search" method="GET" className="w-full">
        <label htmlFor={inputId} className="visually-hidden">
          Search opportunities by exam, authority, category, or notice number
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              id={inputId}
              type="search"
              name="q"
              defaultValue={defaultQuery}
              placeholder="Search SSC, IBPS, RRB, Rajasthan, Haryana, or notice no..."
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="search"
              className="min-h-12 w-full rounded-xl border border-slate-300 bg-white pr-4 pl-11 text-base text-slate-900 placeholder:text-slate-500"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-blue-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
          >
            Search
          </button>
        </div>
      </form>

      {showSuggestions ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="font-medium text-slate-700">Common searches:</span>
          {QUICK_SEARCHES.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-8 items-center rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900"
            >
              {item.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

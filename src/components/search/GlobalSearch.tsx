import Link from 'next/link';
import { Search } from 'lucide-react';

interface GlobalSearchProps {
  defaultQuery?: string;
  showSuggestions?: boolean;
  inputId?: string;
}

const QUICK_SEARCHES = [
  { label: 'BPSC', href: '/search?q=BPSC' },
  { label: 'UPPSC PCS', href: '/search?q=UPPSC' },
  { label: 'Police', href: '/search?q=Police' },
  { label: 'MPSC', href: '/search?q=MPSC' },
  { label: 'Board Exam', href: '/search?q=Board' },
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
          Search exams by name, authority, category, or notice number
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id={inputId}
              type="search"
              name="q"
              defaultValue={defaultQuery}
              placeholder="Search exam name, authority (BPSC, UPPSC, RPSC), state, or notice no..."
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="search"
              className="min-h-12 w-full rounded-xl border border-control bg-card pr-4 pl-10 text-base text-ink placeholder:text-ink-muted shadow-2xs transition-colors focus:border-ember focus:bg-card"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-ember px-6 text-sm font-semibold text-ink shadow-2xs transition-colors hover:bg-ember-hover"
          >
            Search Exams
          </button>
        </div>
      </form>

      {showSuggestions ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
          <span className="font-medium text-ink-muted">Popular exams:</span>
          {QUICK_SEARCHES.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-8 items-center rounded-full border border-hairline bg-card px-3 py-1 font-medium text-ink-secondary transition-colors hover:border-ember/50 hover:bg-subtle hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

import Link from 'next/link';
import { translate, type Locale } from '@/lib/localization';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPaginationWindow } from '@/lib/pagination';

interface PaginationProps {
  basePath: string;
  searchParams: Record<string, string | undefined>;
  page: number;
  totalPages: number;
  hash?: string;
  locale?: Locale;
}

function buildPageHref(
  basePath: string,
  searchParams: Record<string, string | undefined>,
  targetPage: number,
  hash?: string,
): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value && key !== 'page') {
      sp.set(key, value);
    }
  }
  if (targetPage > 1) {
    sp.set('page', String(targetPage));
  }
  const qs = sp.toString();
  const base = qs ? `${basePath}?${qs}` : basePath;
  return hash ? `${base}#${hash.replace(/^#/, '')}` : base;
}

export function Pagination({
  basePath,
  searchParams,
  page,
  totalPages,
  hash,
  locale = 'en',
}: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  if (safeTotalPages <= 1 && page <= 1) return null;

  const hasPrev = page > 1;
  const hasNext = page < safeTotalPages;
  const prevTarget = Math.max(1, Math.min(page - 1, safeTotalPages));
  const tokens = getPaginationWindow(page, safeTotalPages);

  return (
    <nav
      aria-label={translate(locale, 'Pagination')}
      className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4"
    >
      <div className="tabular-nums text-sm text-ink-secondary">
        {locale === 'hi' ? (
          `पृष्ठ ${page} / ${safeTotalPages}`
        ) : (
          <>
            Page <span className="font-semibold text-ink">{page}</span> of{' '}
            <span className="font-semibold text-ink">{safeTotalPages}</span>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {hasPrev ? (
          <Link
            href={buildPageHref(basePath, searchParams, prevTarget, hash)}
            className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-control bg-card px-3 text-sm font-medium text-ink hover:bg-subtle"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>{translate(locale, 'Previous')}</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-hairline bg-subtle px-3 text-sm font-medium text-ink-muted"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>{translate(locale, 'Previous')}</span>
          </span>
        )}

        <div className="hidden items-center gap-1 sm:flex">
          {tokens.map((tok, idx) =>
            tok === 'ellipsis' ? (
              <span key={`e-${idx}`} className="px-2 text-sm text-ink-muted" aria-hidden="true">
                &hellip;
              </span>
            ) : tok === page ? (
              <span
                key={tok}
                aria-current="page"
                className="tabular-nums inline-flex h-10 min-w-10 items-center justify-center rounded-lg border border-ember bg-[#FDECE4] px-2.5 text-sm font-bold text-ink"
              >
                {tok}
              </span>
            ) : (
              <Link
                key={tok}
                href={buildPageHref(basePath, searchParams, tok, hash)}
                className="tabular-nums inline-flex h-10 min-w-10 items-center justify-center rounded-lg border border-hairline bg-card px-2.5 text-sm font-medium text-ink-secondary hover:border-control hover:bg-subtle hover:text-ink"
              >
                {tok}
              </Link>
            ),
          )}
        </div>

        {hasNext ? (
          <Link
            href={buildPageHref(basePath, searchParams, page + 1, hash)}
            className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-control bg-card px-3 text-sm font-medium text-ink hover:bg-subtle"
          >
            <span>{locale === 'hi' ? translate(locale, 'Next Page') : 'Next'}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-hairline bg-subtle px-3 text-sm font-medium text-ink-muted"
          >
            <span>{locale === 'hi' ? translate(locale, 'Next Page') : 'Next'}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}

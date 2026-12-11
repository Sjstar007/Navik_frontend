'use client';

import { translate, type Locale } from '@/lib/localization';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatPageRange, getPaginationWindow } from '@/lib/pagination';

interface ClientPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  itemLabel?: string;
  locale?: Locale;
  loading?: boolean;
  pageSizeOptions?: number[];
  onPageChange: (nextPage: number) => void;
  onPageSizeChange?: (nextPageSize: number) => void;
}

export function ClientPagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  itemLabel = 'items',
  locale = 'en',
  loading = false,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
}: ClientPaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const tokens = getPaginationWindow(page, safeTotalPages);
  const { start, end } = formatPageRange(page, pageSize, totalItems);

  const hasPrev = page > 1;
  const hasNext = page < safeTotalPages;
  const prevTarget = Math.min(page - 1, safeTotalPages);

  return (
    <nav
      aria-label={translate(locale, 'Pagination')}
      className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3 text-xs text-ink-secondary"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="tabular-nums">
          {locale === 'hi' ? (
            totalItems ? (
              `${totalItems} में से ${start}–${end} संस्थाएँ`
            ) : (
              '0 संस्थाएँ'
            )
          ) : totalItems > 0 ? (
            <>
              Showing{' '}
              <strong className="text-ink">
                {start}&ndash;{end}
              </strong>{' '}
              of <strong className="text-ink">{totalItems}</strong> {itemLabel}
            </>
          ) : (
            <>0 {itemLabel}</>
          )}
        </span>

        {pageSizeOptions && onPageSizeChange ? (
          <label className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
            <span>Rows:</span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              disabled={loading}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="min-h-8 rounded-lg border border-control bg-card px-2 text-xs font-medium text-ink"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {safeTotalPages > 1 || page > 1 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={loading || !hasPrev}
            onClick={() => onPageChange(Math.max(1, prevTarget))}
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-control bg-card px-2.5 font-medium text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locale === 'hi' ? translate(locale, 'Previous') : 'Prev'}</span>
          </button>

          <div className="hidden items-center gap-1 sm:flex">
            {tokens.map((tok, idx) =>
              tok === 'ellipsis' ? (
                <span key={`e-${idx}`} className="px-1.5 text-ink-muted" aria-hidden="true">
                  &hellip;
                </span>
              ) : (
                <button
                  key={tok}
                  type="button"
                  disabled={loading}
                  aria-current={tok === page ? 'page' : undefined}
                  onClick={() => {
                    if (tok !== page) onPageChange(tok);
                  }}
                  className={`tabular-nums inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 font-semibold transition-colors ${
                    tok === page
                      ? 'border-ember bg-[#FDECE4] text-ink'
                      : 'border-hairline bg-card text-ink-secondary hover:border-control hover:text-ink'
                  } disabled:opacity-60`}
                >
                  {tok}
                </button>
              ),
            )}
          </div>

          <span className="tabular-nums px-1.5 text-[11px] font-medium text-ink sm:hidden">
            {page} / {safeTotalPages}
          </span>

          <button
            type="button"
            disabled={loading || !hasNext}
            onClick={() => onPageChange(Math.min(safeTotalPages, page + 1))}
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-control bg-card px-2.5 font-medium text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>{locale === 'hi' ? translate(locale, 'Next Page') : 'Next'}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </nav>
  );
}

import { formatIstDate, formatIstDateTime } from '@/lib/formatters';
import type { OpportunityDetailDto } from '@/types/opportunity';

interface ImportantDatesProps {
  opportunity: OpportunityDetailDto;
}

export function ImportantDates({ opportunity }: ImportantDatesProps) {
  const openDate = formatIstDateTime(opportunity.applicationOpenAt);
  const closeDate = formatIstDateTime(opportunity.applicationCloseAt);
  const keyDate = formatIstDate(opportunity.importantDate);
  const sourcePublished = formatIstDate(opportunity.sourcePublishedAt);

  return (
    <section
      aria-labelledby="important-dates-heading"
      className="rounded-xl border border-hairline bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3.5">
        <h2 id="important-dates-heading" className="text-base font-bold text-ink sm:text-lg">
          Important Dates
        </h2>
        <span className="text-xs font-medium text-ink-muted">India Standard Time (IST)</span>
      </div>

      <dl className="divide-y divide-hairline text-sm">
        <div className="grid gap-1 py-3 sm:grid-cols-[220px_1fr] sm:items-baseline sm:gap-4">
          <dt className="text-xs font-medium text-ink-muted">Notice / Source Issue Date</dt>
          <dd className="tabular-nums font-semibold text-ink">
            {sourcePublished ?? 'Not stated in the source'}
          </dd>
        </div>

        <div className="grid gap-1 py-3 sm:grid-cols-[220px_1fr] sm:items-baseline sm:gap-4">
          <dt className="text-xs font-medium text-ink-muted">
            {opportunity.importantDateLabel ?? 'Primary Event / Deadline'}
          </dt>
          <dd className="tabular-nums font-semibold text-ink">
            {keyDate ?? 'Not stated in the source'}
            {opportunity.isTentative ? (
              <span className="ml-2 inline-flex rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-950">
                Tentative
              </span>
            ) : null}
          </dd>
        </div>

        {openDate ? (
          <div className="grid gap-1 py-3 sm:grid-cols-[220px_1fr] sm:items-baseline sm:gap-4">
            <dt className="text-xs font-medium text-ink-muted">Application Opening</dt>
            <dd className="tabular-nums font-semibold text-ink">{openDate}</dd>
          </div>
        ) : null}

        {closeDate ? (
          <div className="grid gap-1 py-3 sm:grid-cols-[220px_1fr] sm:items-baseline sm:gap-4">
            <dt className="text-xs font-medium text-ink-muted">Application Closing</dt>
            <dd className="tabular-nums font-semibold text-ink">{closeDate}</dd>
          </div>
        ) : null}
      </dl>
    </section>
  );
}

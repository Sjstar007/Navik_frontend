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
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="important-dates-heading" className="text-lg font-bold text-slate-900">
          Important Dates
        </h2>
        <span className="text-xs font-medium text-slate-600">
          Timezone: India Standard Time (IST)
        </span>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-slate-50 p-3.5">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Notice / Source Issue Date
          </dt>
          <dd className="mt-1 text-sm font-semibold text-slate-900">
            {sourcePublished ?? 'Not stated in the source'}
          </dd>
        </div>

        <div className="rounded-lg bg-slate-50 p-3.5">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            {opportunity.importantDateLabel ?? 'Primary Event / Deadline'}
          </dt>
          <dd className="mt-1 text-sm font-semibold text-slate-900">
            {keyDate ?? 'Not stated in the source'}
            {opportunity.isTentative ? (
              <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-950">
                Tentative
              </span>
            ) : null}
          </dd>
        </div>

        {openDate ? (
          <div className="rounded-lg bg-slate-50 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Application Opening
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">{openDate}</dd>
          </div>
        ) : null}

        {closeDate ? (
          <div className="rounded-lg bg-slate-50 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Application Closing
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">{closeDate}</dd>
          </div>
        ) : null}
      </dl>
    </section>
  );
}

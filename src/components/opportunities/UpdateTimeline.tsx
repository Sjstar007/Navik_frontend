import { OfficialSourceLink } from '@/components/common/OfficialLinks';
import { VerificationLabel } from '@/components/common/VerificationLabel';
import { formatIstDate } from '@/lib/formatters';
import type { CorrigendumItemDto, OpportunityEventItem } from '@/types/opportunity';

export function CorrigendumItem({ item }: { item: CorrigendumItemDto }) {
  const issuedDate = formatIstDate(item.issuedAt);

  return (
    <li className="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide text-amber-950">
          Corrigendum: {item.noticeReference}
        </span>
        <span className="text-xs text-slate-700">
          Issued: {issuedDate ?? 'Date not stated in source'}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-900">{item.summaryOfChange}</p>
      {item.sourceUrl ? (
        <div className="mt-3">
          <OfficialSourceLink url={item.sourceUrl} label="Official corrigendum source" />
        </div>
      ) : null}
    </li>
  );
}

interface UpdateTimelineProps {
  events: OpportunityEventItem[];
  corrigenda: CorrigendumItemDto[];
}

export function UpdateTimeline({ events, corrigenda }: UpdateTimelineProps) {
  if (events.length === 0 && corrigenda.length === 0) {
    return (
      <section
        aria-labelledby="timeline-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <h2 id="timeline-heading" className="text-lg font-bold text-slate-900">
          Update &amp; Corrigendum Timeline
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          No subsequent lifecycle events or corrigenda have been recorded yet.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="timeline-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <h2 id="timeline-heading" className="text-lg font-bold text-slate-900">
        Update &amp; Corrigendum Timeline
      </h2>

      {corrigenda.length > 0 ? (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-slate-900">Corrigenda &amp; Revised Notices</h3>
          <ul className="mt-2 space-y-3">
            {corrigenda.map((item) => (
              <CorrigendumItem key={item.id} item={item} />
            ))}
          </ul>
        </div>
      ) : null}

      {events.length > 0 ? (
        <div className="mt-5">
          <h3 className="text-sm font-semibold text-slate-900">Lifecycle Events</h3>
          <ol className="mt-3 space-y-3 border-l-2 border-slate-200 pl-4">
            {events.map((evt) => {
              const evtDate = formatIstDate(evt.eventAt);
              return (
                <li
                  key={evt.id}
                  className="relative rounded-lg border border-slate-200 bg-slate-50 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{evt.title}</span>
                    <VerificationLabel
                      confidence={evt.confidenceStatus}
                      isTentative={evt.confidenceStatus === 'TENTATIVE'}
                      compact
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-700">
                    Stage: <strong>{evt.eventStatus}</strong> &middot; Date:{' '}
                    {evtDate ?? 'Not stated in the source'}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      ) : null}
    </section>
  );
}

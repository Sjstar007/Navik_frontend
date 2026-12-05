import Link from 'next/link';
import { LastChecked } from '@/components/common/LastChecked';
import { OfficialSourceLink } from '@/components/common/OfficialLinks';
import { formatIstDate } from '@/lib/formatters';
import type { OpportunityDetailDto } from '@/types/opportunity';

interface SourceProvenancePanelProps {
  opportunity: OpportunityDetailDto;
}

export function SourceProvenancePanel({ opportunity }: SourceProvenancePanelProps) {
  const sourceDate = formatIstDate(opportunity.sourcePublishedAt);

  return (
    <section
      aria-labelledby="source-verification-heading"
      className="rounded-xl border border-teal-700/25 bg-card p-5 sm:p-6"
    >
      <div className="border-b border-hairline pb-3.5">
        <h2 id="source-verification-heading" className="text-base font-bold text-ink sm:text-lg">
          Source &amp; Verification Provenance
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-secondary sm:text-sm">
          Every material fact points to an official publisher notice with separate machine check and
          human verification timestamps.
        </p>
      </div>

      <dl className="grid gap-4 py-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-ink-muted">Official Conducting Authority</dt>
          <dd className="mt-1 font-semibold text-ink">
            <Link
              href={`/authorities/${opportunity.authoritySlug}`}
              className="text-teal-800 hover:underline"
            >
              {opportunity.authorityName}
            </Link>
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-ink-muted">Notice / Reference Number</dt>
          <dd className="mt-1 font-semibold text-ink">
            {opportunity.noticeNumber ?? 'Not stated in the source'}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-ink-muted">Official Source Reference</dt>
          <dd className="mt-1 font-medium text-ink">{opportunity.sourceTitle}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-ink-muted">Source Published Date</dt>
          <dd className="tabular-nums mt-1 font-semibold text-ink">
            {sourceDate ?? 'Not stated in the source'}
          </dd>
        </div>
      </dl>

      <LastChecked
        machineCheckedAt={opportunity.machineCheckedAt}
        humanVerifiedAt={opportunity.humanVerifiedAt}
      />

      <div className="mt-4">
        <OfficialSourceLink
          url={opportunity.officialSourceUrl}
          label={`Verify on official source (${opportunity.authorityName})`}
        />
      </div>
    </section>
  );
}

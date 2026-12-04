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
      className="rounded-xl border border-teal-200 bg-white p-5 sm:p-6"
    >
      <h2 id="source-verification-heading" className="text-lg font-bold text-slate-900">
        Source &amp; Verification Provenance
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Every material fact on Navik points to an official publisher notice with separate machine
        check and human verification timestamps.
      </p>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Official Conducting Authority
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            <Link
              href={`/authorities/${opportunity.authoritySlug}`}
              className="text-blue-800 hover:underline"
            >
              {opportunity.authorityName}
            </Link>
          </dd>
        </div>

        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Notice / Reference Number
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {opportunity.noticeNumber ?? 'Not stated in the source'}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Official Source Reference
          </dt>
          <dd className="mt-1 font-medium text-slate-900">{opportunity.sourceTitle}</dd>
        </div>

        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Source Published Date
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {sourceDate ?? 'Not stated in the source'}
          </dd>
        </div>
      </dl>

      <div className="mt-4">
        <LastChecked
          machineCheckedAt={opportunity.machineCheckedAt}
          humanVerifiedAt={opportunity.humanVerifiedAt}
        />
      </div>

      <div className="mt-4">
        <OfficialSourceLink
          url={opportunity.officialSourceUrl}
          label={`Verify on official source (${opportunity.authorityName})`}
        />
      </div>
    </section>
  );
}

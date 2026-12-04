import type { ReactNode } from 'react';
import Link from 'next/link';
import { Calendar, MapPin } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { VerificationLabel } from '@/components/common/VerificationLabel';
import { formatIstDate, formatIstDateTime, getOpportunityTypeLabel } from '@/lib/formatters';
import type { OpportunityCardDto } from '@/types/opportunity';

interface OpportunityCardProps {
  opportunity: OpportunityCardDto;
  highlightQuery?: string;
}

function renderHighlightedText(text: string, query?: string): ReactNode {
  const cleaned = query?.trim();
  if (!cleaned) return text;

  const escaped = cleaned.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, idx) =>
    part.toLowerCase() === cleaned.toLowerCase() ? (
      <mark key={idx} className="rounded bg-amber-100 px-0.5 text-slate-950">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function OpportunityCard({ opportunity, highlightQuery }: OpportunityCardProps) {
  const keyDate = formatIstDate(opportunity.importantDate);
  const verifiedDate = formatIstDateTime(opportunity.humanVerifiedAt);
  const updatedDate = formatIstDate(opportunity.updatedAt);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-colors hover:border-slate-300">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={opportunity.lifecycleStatus} />
        <VerificationLabel
          confidence={opportunity.confidenceStatus}
          isTentative={opportunity.isTentative}
          compact
        />
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
          {getOpportunityTypeLabel(opportunity.opportunityType)}
        </span>
        {opportunity.isSamplePreview ? (
          <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-950">
            Sample Preview
          </span>
        ) : null}
      </div>

      <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900">
        <Link
          href={`/opportunities/${opportunity.slug}`}
          className="hover:text-blue-800 hover:underline"
        >
          {renderHighlightedText(opportunity.title, highlightQuery)}
        </Link>
      </h2>

      <p className="mt-1 text-sm font-medium text-slate-700">
        <Link
          href={`/authorities/${opportunity.authoritySlug}`}
          className="hover:text-blue-800 hover:underline"
        >
          {renderHighlightedText(opportunity.authorityName, highlightQuery)}
        </Link>
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          <span>{opportunity.region}</span>
        </span>

        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          <span>
            {opportunity.importantDateLabel ? `${opportunity.importantDateLabel}: ` : 'Key date: '}
            <strong className="font-semibold text-slate-900">
              {keyDate ?? 'Not stated in source'}
            </strong>
          </span>
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
        <span>
          {verifiedDate ? `Human verified: ${verifiedDate}` : `Updated: ${updatedDate ?? 'Recent'}`}
        </span>
        <Link
          href={`/opportunities/${opportunity.slug}`}
          className="font-semibold text-blue-800 hover:underline"
        >
          View details &amp; official link &rarr;
        </Link>
      </div>
    </article>
  );
}

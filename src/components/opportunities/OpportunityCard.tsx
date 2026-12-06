import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Calendar, MapPin } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { VerificationLabel } from '@/components/common/VerificationLabel';
import { formatIstDate, formatIstDateTime, getOpportunityTypeLabel } from '@/lib/formatters';
import type { OpportunityCardDto } from '@/types/opportunity';

interface OpportunityCardProps {
  opportunity: OpportunityCardDto;
  highlightQuery?: string;
  headingLevel?: 'h2' | 'h3';
}

function renderHighlightedText(text: string, query?: string): ReactNode {
  const cleaned = query?.trim();
  if (!cleaned) return text;

  const escaped = cleaned.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, idx) =>
    part.toLowerCase() === cleaned.toLowerCase() ? (
      <mark key={idx} className="rounded bg-[#FDECE4] px-0.5 text-ink">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function OpportunityCard({
  opportunity,
  highlightQuery,
  headingLevel = 'h2',
}: OpportunityCardProps) {
  const keyDate = formatIstDate(opportunity.importantDate);
  const officialNoticeDate = formatIstDate(opportunity.sourcePublishedAt);
  const verifiedDate = formatIstDateTime(opportunity.humanVerifiedAt);
  const updatedDate = formatIstDate(opportunity.updatedAt);
  const TitleTag = headingLevel;

  return (
    <article className="group rounded-xl border border-hairline bg-card p-5 transition-all duration-150 hover:border-ember/40 hover:shadow-[0_10px_28px_rgba(31,27,22,0.06)]">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={opportunity.lifecycleStatus} />
        <VerificationLabel
          confidence={opportunity.confidenceStatus}
          isTentative={opportunity.isTentative}
          compact
        />
        <span className="rounded-md bg-raised px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
          {getOpportunityTypeLabel(opportunity.opportunityType)}
        </span>
        {opportunity.isSamplePreview ? (
          <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-950">
            Sample Preview
          </span>
        ) : null}
      </div>

      <TitleTag className="mt-3 text-base font-semibold leading-snug text-ink sm:text-lg">
        <Link
          href={`/opportunities/${opportunity.slug}`}
          className="transition-colors group-hover:text-ember-text hover:underline"
        >
          {renderHighlightedText(opportunity.title, highlightQuery)}
        </Link>
      </TitleTag>

      <p className="mt-1 text-sm font-medium text-ink-secondary">
        <Link
          href={`/authorities/${opportunity.authoritySlug}`}
          className="hover:text-ink hover:underline"
        >
          {renderHighlightedText(opportunity.authorityName, highlightQuery)}
        </Link>
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-secondary">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
          <span>{opportunity.region}</span>
        </span>

        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
          <span>
            {opportunity.importantDateLabel ? `${opportunity.importantDateLabel}: ` : 'Key date: '}
            <strong className="tabular-nums font-semibold text-ink">
              {keyDate ?? 'Not stated in source'}
            </strong>
          </span>
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 text-xs text-ink-muted">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
          {officialNoticeDate ? (
            <span>Notice date: {officialNoticeDate}</span>
          ) : opportunity.noticeYear ? (
            <span>Cycle: {opportunity.noticeYear}</span>
          ) : null}
          <span>
            {verifiedDate ? `Verified: ${verifiedDate}` : `Checked: ${updatedDate ?? 'Recent'}`}
          </span>
        </div>
        <Link
          href={`/opportunities/${opportunity.slug}`}
          className="inline-flex items-center gap-1 font-semibold text-ember-text transition-colors hover:underline"
        >
          <span>View details &amp; official link</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

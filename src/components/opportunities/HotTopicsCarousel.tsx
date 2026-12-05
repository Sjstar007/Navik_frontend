import Link from 'next/link';
import { ArrowUpRight, Calendar, Flame } from 'lucide-react';
import { Carousel, type CarouselSlideItem } from '@/components/common/Carousel';
import { StatusBadge } from '@/components/common/StatusBadge';
import { VerificationLabel } from '@/components/common/VerificationLabel';
import { formatIstDate, getOpportunityTypeLabel } from '@/lib/formatters';
import type { OpportunityCardDto } from '@/types/opportunity';

interface HotTopicsCarouselProps {
  items: OpportunityCardDto[];
}

export function HotTopicsCarousel({ items }: HotTopicsCarouselProps) {
  if (items.length === 0) {
    return null;
  }

  const slides: CarouselSlideItem[] = items.map((item) => {
    const keyDate = formatIstDate(item.importantDate ?? item.applicationCloseAt);

    return {
      id: item.id,
      label: item.title,
      content: (
        <article className="flex h-full flex-col justify-between rounded-xl border border-hairline bg-card p-5 transition-all duration-150 hover:border-ember/45 hover:shadow-[0_10px_28px_rgba(31,27,22,0.06)]">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge status={item.lifecycleStatus} />
              <span className="text-[11px] font-medium text-ink-muted">
                {getOpportunityTypeLabel(item.opportunityType)}
              </span>
            </div>

            <h3 className="mt-3 line-clamp-2 text-base font-semibold leading-snug text-ink">
              <Link
                href={`/opportunities/${item.slug}`}
                className="transition-colors hover:text-ember-text hover:underline"
              >
                {item.title}
              </Link>
            </h3>

            <p className="mt-1.5 text-xs font-medium text-ink-secondary">
              {item.authorityName} &middot; {item.region}
            </p>
          </div>

          <div className="mt-4 space-y-3 border-t border-hairline pt-3">
            <div className="flex items-center justify-between gap-2 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                <span>{item.importantDateLabel ?? 'Key date'}:</span>
              </span>
              <span className="tabular-nums font-semibold text-ink">
                {keyDate ?? 'Check notice'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <VerificationLabel
                confidence={item.confidenceStatus}
                isTentative={item.isTentative}
                compact
              />
              <Link
                href={`/opportunities/${item.slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-ember-text hover:underline"
              >
                <span>Details</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>
      ),
    };
  });

  return (
    <Carousel
      title="Hot Topics"
      subtitle="Active notifications, approaching deadlines, and high-interest official updates."
      badge={
        <span className="inline-flex items-center gap-1 rounded-md border border-ember/25 bg-[#FDECE4] px-2 py-0.5 text-[11px] font-semibold text-ink">
          <Flame className="h-3 w-3 text-ember" aria-hidden="true" />
          <span>Verified feed</span>
        </span>
      }
      headerAction={
        <Link
          href="/updates"
          className="hidden text-xs font-semibold text-ember-text hover:underline sm:inline-flex"
        >
          All updates &rarr;
        </Link>
      }
      slides={slides}
    />
  );
}

'use client';

import { ArrowUpRight, BookOpen } from 'lucide-react';
import { Carousel, type CarouselSlideItem } from '@/components/common/Carousel';
import { publicEnv } from '@/lib/env';
import type { PublicCampaignDto } from '@/types/opportunity';

const DEFAULT_SAMPLE_CAMPAIGNS: PublicCampaignDto[] = [
  {
    id: 'ad-test-series',
    sponsorName: 'Partner Education Network',
    title: 'Structured Mock Tests for SSC CGL, IBPS PO & RRB NTPC',
    description:
      'Independent test-prep partner space for timed computer-based mock papers and bilingual syllabus drills.',
    ctaLabel: 'Explore partner slot',
    destinationUrl: '/contact?topic=sponsorship-ssc-banking',
    categoryTag: 'Exam Preparation',
    targetCategory: null,
    placement: 'HOMEPAGE_SPONSORED',
    disclosure:
      'Sponsored placements never influence AvsarPath editorial ranking or verification status.',
  },
];

interface SponsoredCarouselProps {
  campaigns?: PublicCampaignDto[];
}

export function SponsoredCarousel({ campaigns }: SponsoredCarouselProps) {
  const activeList =
    campaigns && campaigns.length > 0 ? campaigns : campaigns ? [] : DEFAULT_SAMPLE_CAMPAIGNS;

  if (activeList.length === 0) {
    return null;
  }

  const recordClick = (campaignId: string) => {
    if (campaignId.startsWith('ad-')) return;
    const url = `${publicEnv.NEXT_PUBLIC_API_BASE_URL.replace(/\/+$/, '')}/campaigns/${encodeURIComponent(campaignId)}/click`;
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(url, '');
    } else {
      void fetch(url, { method: 'POST', keepalive: true }).catch(() => undefined);
    }
  };

  const slides: CarouselSlideItem[] = activeList.map((ad) => {
    const isExternal = ad.destinationUrl.startsWith('http');
    return {
      id: ad.id,
      label: `${ad.sponsorName}: ${ad.title}`,
      content: (
        <article className="flex h-full flex-col justify-between rounded-xl border border-hairline bg-subtle p-5 transition-all duration-150 hover:border-ember/40 hover:bg-card">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-md border border-control bg-card px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-secondary">
                Sponsored
              </span>
              <span className="text-[11px] font-medium text-ink-muted">{ad.categoryTag}</span>
            </div>

            <div className="mt-3 flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-card">
                <BookOpen className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-ink-muted">{ad.sponsorName}</p>
                <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-ink">
                  {ad.title}
                </h3>
              </div>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">{ad.description}</p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 text-xs">
            <span className="text-[11px] text-ink-muted">Advertisement</span>
            <a
              href={ad.destinationUrl}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer sponsored' : undefined}
              onClick={() => recordClick(ad.id)}
              className="inline-flex items-center gap-1 font-semibold text-ember-text hover:underline"
            >
              <span>{ad.ctaLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </article>
      ),
    };
  });

  return (
    <section
      aria-label="Sponsored resources and partner placements"
      className="rounded-2xl border border-hairline bg-card p-5 sm:p-6"
    >
      <Carousel
        title="Partner Resources & Ads"
        subtitle="Clearly labelled preparation resources and partner placements."
        badge={
          <span className="inline-flex items-center rounded-md border border-control bg-raised px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-secondary">
            Advertisement
          </span>
        }
        disclosure="Sponsored placements never influence AvsarPath editorial ranking or verification status."
        slides={slides}
      />
    </section>
  );
}

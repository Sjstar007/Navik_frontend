import Link from 'next/link';
import { ArrowUpRight, BookOpen, Compass, FileText } from 'lucide-react';
import { Carousel, type CarouselSlideItem } from '@/components/common/Carousel';

interface SponsoredPlacement {
  id: string;
  sponsorName: string;
  headline: string;
  description: string;
  ctaLabel: string;
  href: string;
  categoryTag: string;
  icon: 'book' | 'doc' | 'guide';
}

const SPONSORED_PLACEMENTS: SponsoredPlacement[] = [
  {
    id: 'ad-test-series',
    sponsorName: 'Partner Education Network',
    headline: 'Structured Mock Tests for SSC CGL, IBPS PO & RRB NTPC',
    description:
      'Independent test-prep partner space for timed computer-based mock papers and bilingual syllabus drills.',
    ctaLabel: 'Explore partner slot',
    href: '/contact?topic=sponsorship-ssc-banking',
    categoryTag: 'Exam Preparation',
    icon: 'book',
  },
  {
    id: 'ad-state-psc-digest',
    sponsorName: 'Regional Study Digest',
    headline: 'Rajasthan RAS, RPSC & Haryana CET Current Affairs Compendium',
    description:
      'Editorial partner resource slot featuring state-specific GS digests, PYQ booklets, and syllabus trackers.',
    ctaLabel: 'View partner details',
    href: '/contact?topic=sponsorship-state-psc',
    categoryTag: 'State PSC Prep',
    icon: 'doc',
  },
  {
    id: 'ad-document-checklist',
    sponsorName: 'Career Guidance Desk',
    headline: 'Document Checklist & Scholarship Filing Guides for Students',
    description:
      'Step-by-step income certificate, domicile, and OMR readiness resources from verified education advertisers.',
    ctaLabel: 'Advertise on Navik',
    href: '/contact?topic=sponsorship-scholarships',
    categoryTag: 'Student Services',
    icon: 'guide',
  },
  {
    id: 'ad-book-store',
    sponsorName: 'Open Partner Placement',
    headline: 'Feature Your Verified Exam Book, Course, or Mock Test Here',
    description:
      'Transparent, clearly labelled sponsorship placements with strict separation from Navik verification.',
    ctaLabel: 'Inquire about placement',
    href: '/contact?topic=sponsorship',
    categoryTag: 'Partner Slot',
    icon: 'book',
  },
];

function renderPlacementIcon(kind: SponsoredPlacement['icon']) {
  if (kind === 'doc') return <FileText className="h-4 w-4 text-ink-secondary" aria-hidden="true" />;
  if (kind === 'guide')
    return <Compass className="h-4 w-4 text-ink-secondary" aria-hidden="true" />;
  return <BookOpen className="h-4 w-4 text-ink-secondary" aria-hidden="true" />;
}

export function SponsoredCarousel() {
  const slides: CarouselSlideItem[] = SPONSORED_PLACEMENTS.map((ad) => ({
    id: ad.id,
    label: `${ad.sponsorName}: ${ad.headline}`,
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
              {renderPlacementIcon(ad.icon)}
            </span>
            <div>
              <p className="text-[11px] font-medium text-ink-muted">{ad.sponsorName}</p>
              <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-ink">
                {ad.headline}
              </h3>
            </div>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">{ad.description}</p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 text-xs">
          <span className="text-[11px] text-ink-muted">Advertisement</span>
          <Link
            href={ad.href}
            className="inline-flex items-center gap-1 font-semibold text-ember-text hover:underline"
          >
            <span>{ad.ctaLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </article>
    ),
  }));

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
        disclosure="Sponsored placements never influence Navik editorial ranking or verification status."
        slides={slides}
      />
    </section>
  );
}

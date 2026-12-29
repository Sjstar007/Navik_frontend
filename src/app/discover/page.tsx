import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck } from 'lucide-react';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import { CivicHero, CivicTrust } from '@/components/layout/CivicFrame';
import { CivicCampaignLink } from '@/components/civic/CivicCampaignLink';
import { CivicHotTopics, HomeDiscovery } from '@/components/civic/HomeDiscovery';
import { civicCatalog } from '@/lib/civic-catalog';
import { publicEnv } from '@/lib/env';
import {
  fetchActiveCampaigns,
  fetchAuthorities,
  fetchAllPublishedOpportunities,
} from '@/lib/opportunities-service';
import { buildWebsiteAndOrganizationJsonLd, serializeJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    absolute: `Discover Sarkari Jobs & Govt Exams 2026 - ${publicEnv.NEXT_PUBLIC_APP_NAME}`,
  },
  description: `Discover verified sarkari jobs, government exams, scholarships, admissions and results on ${publicEnv.NEXT_PUBLIC_APP_NAME}.com — browse by category, state and authority with direct official links.`,
  alternates: { canonical: '/discover' },
  openGraph: {
    url: '/discover',
    title: `Discover Sarkari Jobs & Govt Exams 2026 - ${publicEnv.NEXT_PUBLIC_APP_NAME}`,
    description: `Discover verified sarkari jobs, government exams, scholarships, admissions and results on ${publicEnv.NEXT_PUBLIC_APP_NAME}.com — browse by category, state and authority with direct official links.`,
  },
};

export default async function HomePage() {
  const [inventory, authorities, activeCampaigns] = await Promise.all([
    fetchAllPublishedOpportunities({ sort: 'updated' }),
    fetchAuthorities(),
    fetchActiveCampaigns('HOMEPAGE_SPONSORED'),
  ]);
  const total = inventory.apiError || inventory.isSampleData ? null : inventory.total;
  const hotTopics = inventory.items
    .filter(
      (item) =>
        item.lifecycleStatus === 'APPLICATION_OPEN' &&
        item.applicationCloseAt &&
        Date.parse(item.applicationCloseAt) > Date.now(),
    )
    .sort((a, b) => Date.parse(a.applicationCloseAt!) - Date.parse(b.applicationCloseAt!))
    .slice(0, 8);
  const featured = ['upsc', 'ssc', 'nta']
    .map((slug) => authorities.find((item) => item.slug === slug))
    .filter((item) => item !== undefined);
  const categories = civicCatalog.map(({ id, tab, title, scope, scopeLabel, match, sub }) => ({
    id,
    tab,
    title,
    scope,
    scopeLabel,
    count: total === null ? null : inventory.items.filter(match).length,
    sub: sub.map(([subId, label]) => ({ id: subId, label })),
  }));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildWebsiteAndOrganizationJsonLd()) }}
      />
      {inventory.isSampleData && <SamplePreviewBanner />}
      <CivicHero published={total} authorities={authorities.length} />
      <CivicHotTopics items={hotTopics} />
      <HomeDiscovery categories={categories} total={total} authorities={authorities.length} />
      <section
        aria-label="Sponsored campaigns"
        className="border-b border-light-outline-variant bg-light-surface-container"
      >
        <div className="mx-auto max-w-[1200px] px-gutter-md py-gutter-lg md:px-page-margin">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <span className="font-stitch-mono text-mono-sm uppercase text-light-on-surface-variant">
              Sponsored · Campaign Slot
            </span>
            <Link href="/contact" className="text-label-sm text-light-primary hover:underline">
              Advertise with AvsarPath
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {['AD SLOT 01 · LEADERBOARD', 'AD SLOT 02 · SIDEBAR / CARD'].map((slot, i) => {
              const campaign = activeCampaigns[i];
              return (
                <article
                  key={slot}
                  className={`flex flex-wrap items-center justify-between gap-4 rounded-stitch-md border bg-white p-5 ${i === 0 ? 'border-light-outline-variant md:col-span-2' : 'border-dashed border-light-outline'}`}
                >
                  <div>
                    <p className="font-stitch-mono text-mono-sm text-light-on-surface-variant">
                      {slot}
                    </p>
                    <h3 className="mt-1 text-title-md">
                      {campaign?.title ?? 'Reserve this campaign slot'}
                    </h3>
                    <p className="text-body-md text-light-on-surface-variant">
                      {campaign?.description ??
                        'Reach exam aspirants with a clearly labeled placement.'}
                    </p>
                    {campaign && <p className="text-label-sm">{campaign.disclosure}</p>}
                  </div>
                  {campaign ? (
                    <CivicCampaignLink campaign={campaign} />
                  ) : (
                    <Link
                      href="/contact"
                      className="text-label-lg text-light-primary hover:underline"
                    >
                      Book campaign →
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <section id="authorities" className="border-b border-light-outline-variant">
        <div className="mx-auto max-w-[1200px] px-gutter-md py-gutter-xl md:px-page-margin">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">
                Follow Official Authorities
              </h2>
              <p className="mt-1 text-body-md text-light-on-surface-variant">
                {authorities.length} commissions, boards, and ministries with dedicated opportunity
                pages
              </p>
            </div>
            <Link href="/authorities" className="text-label-lg text-light-primary hover:underline">
              View full directory ({authorities.length}) →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <Link
                key={item.slug}
                href={`/authorities/${item.slug}`}
                className="rounded-stitch-md border border-light-outline-variant bg-white p-5 hover:border-orange"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-title-md">{item.name}</h3>
                  <BadgeCheck className="size-[18px] shrink-0 text-orange" aria-hidden="true" />
                </div>
                <p className="mt-2 text-body-md text-light-on-surface-variant">
                  {total !== null
                    ? `${inventory.items.filter((listing) => listing.authoritySlug === item.slug).length} published opportunities · `
                    : ''}
                  {item.officialDomain}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CivicTrust />
    </>
  );
}

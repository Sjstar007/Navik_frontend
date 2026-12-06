import type { Metadata } from 'next';
import { ErrorState } from '@/components/common/States';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import { HomeExamExperience } from '@/components/opportunities/HomeExamExperience';
import { HotTopicsCarousel } from '@/components/opportunities/HotTopicsCarousel';
import { SponsoredCarousel } from '@/components/opportunities/SponsoredCarousel';
import { GlobalSearch } from '@/components/search/GlobalSearch';
import { AUTHORITIES_CATALOG } from '@/lib/catalog-config';
import { publicEnv } from '@/lib/env';
import {
  fetchActiveCampaigns,
  fetchAllPublishedOpportunities,
  fetchAuthorities,
} from '@/lib/opportunities-service';
import { buildWebsiteAndOrganizationJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    absolute: `Sarkari Jobs 2026 | Govt Jobs, Exams, Results - ${publicEnv.NEXT_PUBLIC_APP_NAME}`,
  },
  description: `Sarkari jobs, government exams, admit cards, answer keys, and official results on ${publicEnv.NEXT_PUBLIC_APP_NAME}.com — verified notices and direct official links across India.`,
  alternates: { canonical: '/' },
  openGraph: {
    url: '/',
    title: `Sarkari Jobs 2026 | Govt Jobs, Exams, Results - ${publicEnv.NEXT_PUBLIC_APP_NAME}`,
    description: `Sarkari jobs, government exams, admit cards, answer keys, and official results on ${publicEnv.NEXT_PUBLIC_APP_NAME}.com — verified notices and direct official links across India.`,
  },
};

export default async function HomePage() {
  const [examsResult, authorities, activeCampaigns] = await Promise.all([
    fetchAllPublishedOpportunities(),
    fetchAuthorities(),
    fetchActiveCampaigns('HOMEPAGE_SPONSORED'),
  ]);

  if (examsResult.apiError) {
    return (
      <main id="main-heading">
        <h1 className="sr-only">{publicEnv.NEXT_PUBLIC_APP_NAME} Exam Directory</h1>
        <ErrorState retryHref="/" />
      </main>
    );
  }

  // Focus right now on exams & competitive recruitment notices (hide schemes/scholarships clutter)
  const examItems = examsResult.items.filter(
    (item) => item.opportunityType !== 'SCHEME' && item.opportunityType !== 'SCHOLARSHIP',
  );

  const nowMs = Date.now();
  const hotTopics = [...examItems]
    .filter((item) => {
      if (item.lifecycleStatus === 'APPLICATION_OPEN') return true;
      if (item.applicationCloseAt && new Date(item.applicationCloseAt).getTime() >= nowMs) {
        return true;
      }
      return false;
    })
    .sort((a, b) => {
      const aClose = a.applicationCloseAt ? new Date(a.applicationCloseAt).getTime() : Infinity;
      const bClose = b.applicationCloseAt ? new Date(b.applicationCloseAt).getTime() : Infinity;
      return aClose - bClose;
    })
    .slice(0, 8);

  const authoritiesCount = authorities.length > 0 ? authorities.length : AUTHORITIES_CATALOG.length;
  const structuredData = buildWebsiteAndOrganizationJsonLd();

  return (
    <div className="space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <HomeExamExperience
        exams={examItems}
        totalPublishedCount={examsResult.total}
        authoritiesCount={authoritiesCount}
        searchSlot={<GlobalSearch showSuggestions inputId="home-search-input" />}
        bannerSlot={examsResult.isSampleData ? <SamplePreviewBanner /> : undefined}
      />

      {hotTopics.length > 0 ? (
        <div className="min-h-[320px]">
          <HotTopicsCarousel items={hotTopics} />
        </div>
      ) : null}

      {activeCampaigns.length > 0 ? (
        <div className="min-h-[260px]">
          <SponsoredCarousel campaigns={activeCampaigns} />
        </div>
      ) : null}

      <DisclaimerNotice />
    </div>
  );
}

import { ErrorState } from '@/components/common/States';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import { HomeExamExperience } from '@/components/opportunities/HomeExamExperience';
import { SponsoredCarousel } from '@/components/opportunities/SponsoredCarousel';
import { GlobalSearch } from '@/components/search/GlobalSearch';
import { AUTHORITIES_CATALOG } from '@/lib/catalog-config';
import {
  fetchActiveCampaigns,
  fetchAuthorities,
  fetchOpportunities,
} from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [examsResult, authorities, activeCampaigns] = await Promise.all([
    fetchOpportunities({ sort: 'updated', pageSize: 100 }),
    fetchAuthorities(),
    fetchActiveCampaigns('HOMEPAGE_SPONSORED'),
  ]);

  if (examsResult.apiError) {
    return (
      <main id="main-heading">
        <h1 className="sr-only">Navik Exam Directory</h1>
        <ErrorState retryHref="/" />
      </main>
    );
  }

  // Focus right now on exams & competitive recruitment notices (hide schemes/scholarships clutter)
  const examItems = examsResult.items.filter(
    (item) => item.opportunityType !== 'SCHEME' && item.opportunityType !== 'SCHOLARSHIP',
  );

  const authoritiesCount = authorities.length > 0 ? authorities.length : AUTHORITIES_CATALOG.length;

  return (
    <div className="space-y-12">
      <HomeExamExperience
        exams={examItems}
        totalPublishedCount={examsResult.total}
        authoritiesCount={authoritiesCount}
        searchSlot={<GlobalSearch showSuggestions inputId="home-search-input" />}
        bannerSlot={examsResult.isSampleData ? <SamplePreviewBanner /> : undefined}
      />

      {activeCampaigns.length > 0 ? <SponsoredCarousel campaigns={activeCampaigns} /> : null}

      <DisclaimerNotice />
    </div>
  );
}

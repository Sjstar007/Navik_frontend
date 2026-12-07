import type { Metadata } from 'next';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { Pagination } from '@/components/common/Pagination';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import { ErrorState } from '@/components/common/States';
import { HomeExamExperience } from '@/components/opportunities/HomeExamExperience';
import { HotTopicsCarousel } from '@/components/opportunities/HotTopicsCarousel';
import type { RawSearchParams } from '@/components/opportunities/ListingHubView';
import { SponsoredCarousel } from '@/components/opportunities/SponsoredCarousel';
import { GlobalSearch } from '@/components/search/GlobalSearch';
import { filterHomeInventory, type ExamCategoryId } from '@/lib/home-filters';
import { AUTHORITIES_CATALOG } from '@/lib/catalog-config';
import { publicEnv } from '@/lib/env';
import {
  fetchActiveCampaigns,
  fetchAuthorities,
  fetchAllPublishedOpportunities,
  fetchOpportunities,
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

const VALID_CATEGORIES = new Set<ExamCategoryId>([
  'all',
  'psc-central',
  'entrance-board',
  'police',
  'teaching-health',
]);

function readParam(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = (await (searchParams ?? Promise.resolve({}))) as RawSearchParams;
  const rawPage = Number(readParam(sp.page) ?? 1);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const rawCategory = (readParam(sp.category) ?? 'all') as ExamCategoryId;
  const activeCategory: ExamCategoryId = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'all';

  const rawRegion = readParam(sp.region)?.trim();
  const activeRegion = rawRegion && rawRegion.length > 0 ? rawRegion : 'All States';

  const [examsResult, authorities, hotTopicsResult, activeCampaigns] = await Promise.all([
    fetchAllPublishedOpportunities({ sort: 'updated', excludeTypes: 'SCHEME,SCHOLARSHIP' }),
    fetchAuthorities(),
    fetchOpportunities({
      status: 'APPLICATION_OPEN',
      sort: 'deadline',
      excludeTypes: 'SCHEME,SCHOLARSHIP',
      page: 1,
      pageSize: 8,
    }),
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

  const { matchingItems, summary } = filterHomeInventory(
    examsResult.items,
    activeCategory,
    activeRegion,
  );
  const pageSize = 24;
  const totalPages = Math.max(1, Math.ceil(matchingItems.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const examItems = matchingItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const hotTopics = hotTopicsResult.items
    .filter((item) => item.opportunityType !== 'SCHEME' && item.opportunityType !== 'SCHOLARSHIP')
    .slice(0, 8);

  const authoritiesCount = authorities.length > 0 ? authorities.length : AUTHORITIES_CATALOG.length;
  const structuredData = buildWebsiteAndOrganizationJsonLd();

  const paginationSearchParams: Record<string, string | undefined> = {
    category: activeCategory !== 'all' ? activeCategory : undefined,
    region: activeRegion !== 'All States' ? activeRegion : undefined,
  };

  return (
    <div className="space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <HomeExamExperience
        exams={examItems}
        summary={summary}
        activeCategory={activeCategory}
        activeRegion={activeRegion}
        totalMatchingCount={matchingItems.length}
        totalExamsCount={summary.examsOnlyTotal}
        authoritiesCount={authoritiesCount}
        searchSlot={<GlobalSearch inputId="home-search-input" />}
        bannerSlot={examsResult.isSampleData ? <SamplePreviewBanner /> : undefined}
        paginationSlot={
          <Pagination
            basePath="/"
            searchParams={paginationSearchParams}
            page={currentPage}
            totalPages={totalPages}
            hash="select-exam"
          />
        }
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

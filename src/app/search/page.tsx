import type { Metadata } from 'next';
import { ListingHubView, type RawSearchParams } from '@/components/opportunities/ListingHubView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Search Opportunities',
  description:
    'Search Indian public opportunities by exam, authority, category, notice number, qualification, or status.',
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const resolved = await searchParams;
  return (
    <ListingHubView
      title="Search Opportunities"
      description="Search across jobs, exams, admit cards, answer keys, results, scholarships, and schemes. Supports common abbreviations like SSC, CGL, IBPS, RRB, RPSC, and HSSC."
      basePath="/search"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Search', href: '/search' },
      ]}
      rawSearchParams={resolved}
      showSearchBar
    />
  );
}

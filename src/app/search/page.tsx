import type { Metadata } from 'next';
import { ListingHubView, type RawSearchParams } from '@/components/opportunities/ListingHubView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Search Government Exams & Sarkari Jobs',
  description:
    'Search Indian public opportunities by exam, authority, state, notice number, qualification, or lifecycle status on AvsarPath.',
  alternates: { canonical: '/search' },
  robots: { index: false, follow: true },
  openGraph: {
    url: '/search',
    title: 'Search Government Exams & Sarkari Jobs - AvsarPath',
    description:
      'Search Indian public opportunities by exam, authority, state, notice number, qualification, or lifecycle status on AvsarPath.',
  },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const resolved = await searchParams;
  return (
    <ListingHubView
      title="Search Government Exams & Opportunities"
      description="Search across jobs, exams, admit cards, answer keys, results, scholarships, and schemes. Supports abbreviations like RAS, BPSC, UPPSC, SSC, CGL, IBPS, RRB, RPSC, and HSSC."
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

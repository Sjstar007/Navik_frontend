import type { Metadata } from 'next';
import OpportunitiesDirectory from '@/components/civic/OpportunitiesDirectory';
import type { RawSearchParams } from '@/components/opportunities/ListingHubView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Verified Opportunities',
  description: 'Browse verified jobs, exams, results, and scholarships from official sources.',
  alternates: { canonical: '/' },
};

export default function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return <OpportunitiesDirectory searchParams={searchParams} basePath="/opportunities" />;
}

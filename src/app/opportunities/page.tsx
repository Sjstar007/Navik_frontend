import type { Metadata } from 'next';
import OpportunitiesDirectory from '@/components/civic/OpportunitiesDirectory';
import type { RawSearchParams } from '@/components/opportunities/ListingHubView';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Verified Opportunities Directory',
  description:
    'Browse verified government jobs, exams, results, and scholarships from official sources.',
  alternates: { canonical: '/' },
  robots: { index: false, follow: true },
};

export default function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return <OpportunitiesDirectory searchParams={searchParams} basePath="/opportunities" />;
}

import type { Metadata } from 'next';
import OpportunitiesDirectory from '@/components/civic/OpportunitiesDirectory';
import type { RawSearchParams } from '@/components/opportunities/ListingHubView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'सत्यापित अवसर',
  description: 'सरकारी नौकरियाँ, परीक्षाएँ, परिणाम और छात्रवृत्तियाँ देखें।',
  alternates: { canonical: '/hi' },
};

export default function HindiOpportunities({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <OpportunitiesDirectory searchParams={searchParams} basePath="/hi/opportunities" locale="hi" />
  );
}

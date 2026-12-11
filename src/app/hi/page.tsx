import type { Metadata } from 'next';
import OpportunitiesDirectory from '@/components/civic/OpportunitiesDirectory';
import type { RawSearchParams } from '@/components/opportunities/ListingHubView';

export const revalidate = 300;

function readParam(value: string | string[] | undefined): string | undefined {
  const first = Array.isArray(value) ? value[0] : value;
  return first?.trim() || undefined;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const sp = await (searchParams ?? Promise.resolve({}));
  const page = readParam(sp.page);
  const hasFilter = Boolean(
    readParam(sp.q) ||
    readParam(sp.category) ||
    readParam(sp.sub) ||
    readParam(sp.region) ||
    readParam(sp.type) ||
    readParam(sp.status) ||
    readParam(sp.verified) ||
    (page && page !== '1'),
  );

  return {
    title: 'सरकारी नौकरी 2026 | सत्यापित परीक्षाएँ और परिणाम - AvsarPath',
    description: 'आधिकारिक स्रोतों से सरकारी नौकरियाँ, परीक्षाएँ, प्रवेश पत्र, परिणाम और छात्रवृत्तियाँ खोजें।',
    alternates: { canonical: '/hi' },
    robots: hasFilter ? { index: false, follow: true } : undefined,
  };
}

export default function HindiHome({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return <OpportunitiesDirectory searchParams={searchParams} basePath="/hi" locale="hi" />;
}

import type { Metadata } from 'next';
import OpportunitiesDirectory from '@/components/civic/OpportunitiesDirectory';
import type { RawSearchParams } from '@/components/opportunities/ListingHubView';
import { publicEnv } from '@/lib/env';
import { buildWebsiteAndOrganizationJsonLd, serializeJsonLd } from '@/lib/seo';

export const revalidate = 300;

const HOME_TITLE = `Sarkari Jobs 2026 | Govt Jobs, Exams, Results - ${publicEnv.NEXT_PUBLIC_APP_NAME}`;
const HOME_DESCRIPTION = `Sarkari jobs, government exams, admit cards, answer keys, and official results on ${publicEnv.NEXT_PUBLIC_APP_NAME}.com — verified notices and direct official links across India.`;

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

  if (hasFilter) {
    return {
      title: { absolute: HOME_TITLE },
      description: HOME_DESCRIPTION,
      alternates: { canonical: '/' },
      robots: { index: false, follow: true },
    };
  }

  return {
    title: { absolute: HOME_TITLE },
    description: HOME_DESCRIPTION,
    alternates: { canonical: '/' },
    openGraph: {
      url: '/',
      type: 'website',
      locale: 'en_IN',
      siteName: publicEnv.NEXT_PUBLIC_APP_NAME,
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      images: ['/opengraph-image'],
    },
    twitter: {
      card: 'summary_large_image',
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      images: ['/opengraph-image'],
    },
  };
}

export default function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildWebsiteAndOrganizationJsonLd()) }}
      />
      <OpportunitiesDirectory
        searchParams={searchParams}
        basePath="/"
        heroTitle="Sarkari Jobs, Government Exams & Results — Verified from Official Notices"
        heroSubtitle="Search Sarkari jobs 2026, govt jobs, sarkari naukri, admit cards, answer keys, syllabus, cut off, previous year papers, and official results 2026 across India."
      />
    </>
  );
}

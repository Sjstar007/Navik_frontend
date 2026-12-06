import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ListingHubView, type RawSearchParams } from '@/components/opportunities/ListingHubView';
import { ALL_JOB_HUBS } from '@/lib/catalog-config';

export const dynamic = 'force-dynamic';

function getJobHub(segment: string) {
  return ALL_JOB_HUBS.find((h) => h.slug === segment) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ segment: string }>;
}): Promise<Metadata> {
  const { segment } = await params;
  const hub = getJobHub(segment);
  if (!hub) return { title: 'Not Found' };

  return {
    title: hub.title,
    description: hub.description,
    alternates: { canonical: hub.href },
    openGraph: {
      url: hub.href,
      title: `${hub.title} - AvsarPath`,
      description: hub.description,
    },
  };
}

export default async function JobSegmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ segment: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { segment } = await params;
  const resolvedSearchParams = await searchParams;
  const hub = getJobHub(segment);

  if (!hub) {
    notFound();
  }

  return (
    <ListingHubView
      title={hub.title}
      description={hub.description}
      basePath={hub.href}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Jobs', href: '/jobs' },
        { label: hub.shortTitle, href: hub.href },
      ]}
      rawSearchParams={resolvedSearchParams}
      defaultQuery={hub.defaultQuery}
      lockedCategory={hub.slug}
    />
  );
}

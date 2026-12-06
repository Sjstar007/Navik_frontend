import type { Metadata } from 'next';
import { ListingHubView, type RawSearchParams } from '@/components/opportunities/ListingHubView';
import { CATEGORY_HUBS } from '@/lib/catalog-config';

export const dynamic = 'force-dynamic';

export function createCategoryHubPage(hubKey: keyof typeof CATEGORY_HUBS) {
  const hub = CATEGORY_HUBS[hubKey]!;

  const metadata: Metadata = {
    title: hub.title,
    description: hub.description,
    alternates: { canonical: hub.href },
    openGraph: {
      url: hub.href,
      title: `${hub.title} - AvsarPath`,
      description: hub.description,
    },
  };

  async function Page({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
    const resolved = await searchParams;
    return (
      <ListingHubView
        title={hub.title}
        description={hub.description}
        basePath={hub.href}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: hub.shortTitle, href: hub.href },
        ]}
        rawSearchParams={resolved}
        defaultQuery={hub.defaultQuery}
        lockedType={hub.defaultQuery.type || undefined}
      />
    );
  }

  return { metadata, Page };
}

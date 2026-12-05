import type { Metadata } from 'next';
import Link from 'next/link';
import { ListingHubView, type RawSearchParams } from '@/components/opportunities/ListingHubView';
import { ALL_JOB_HUBS, CATEGORY_HUBS } from '@/lib/catalog-config';

export const dynamic = 'force-dynamic';

const hub = CATEGORY_HUBS.jobs!;

export const metadata: Metadata = {
  title: hub.title,
  description: hub.description,
  alternates: { canonical: hub.href },
};

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const resolved = await searchParams;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-hairline bg-card p-3.5 text-sm">
        <span className="font-semibold text-ink-secondary">State &amp; Central hubs:</span>
        {ALL_JOB_HUBS.map((item) => (
          <Link
            key={item.slug}
            href={item.href}
            className="inline-flex min-h-9 items-center rounded-lg border border-hairline bg-subtle px-3 font-medium text-ink transition-colors hover:border-ember/50 hover:bg-card"
          >
            {item.shortTitle}
          </Link>
        ))}
      </div>

      <ListingHubView
        title={hub.title}
        description={hub.description}
        basePath={hub.href}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Jobs', href: '/jobs' },
        ]}
        rawSearchParams={resolved}
        defaultQuery={hub.defaultQuery}
        lockedType="JOB"
      />
    </div>
  );
}

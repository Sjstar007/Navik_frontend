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
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3.5 text-sm">
        <span className="font-semibold text-slate-700">State &amp; Central hubs:</span>
        {ALL_JOB_HUBS.map((item) => (
          <Link
            key={item.slug}
            href={item.href}
            className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 font-medium text-slate-800 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900"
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

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { OfficialSourceLink } from '@/components/common/OfficialLinks';
import { Pagination } from '@/components/common/Pagination';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import { OpportunityList } from '@/components/opportunities/OpportunityList';
import { formatAuthorityDisplayName } from '@/components/opportunities/AuthoritiesDirectoryClient';
import {
  fetchAuthorities,
  fetchAuthorityBySlug,
  fetchOpportunities,
} from '@/lib/opportunities-service';
import { buildBreadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const authority = await fetchAuthorityBySlug(slug);
  if (!authority) return { title: 'Authority Not Found' };

  const displayName = formatAuthorityDisplayName(authority);

  return {
    title: displayName,
    description: authority.description,
    alternates: { canonical: `/authorities/${authority.slug}` },
    openGraph: {
      url: `/authorities/${authority.slug}`,
      title: `${displayName} - AvsarPath`,
      description: authority.description,
    },
  };
}

export default async function AuthorityDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ page?: string | string[] }>;
}) {
  const [{ slug }, sp] = await Promise.all([
    params,
    searchParams ?? Promise.resolve({} as { page?: string | string[] }),
  ]);
  const rawPage = Number(Array.isArray(sp.page) ? sp.page[0] : (sp.page ?? 1));
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const [authority, allAuthorities, opportunities] = await Promise.all([
    fetchAuthorityBySlug(slug),
    fetchAuthorities(),
    fetchOpportunities({ authority: slug, page, pageSize: 12 }),
  ]);

  if (!authority) {
    notFound();
  }

  const displayName = formatAuthorityDisplayName(authority);
  const authorityJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: authority.name,
      url: authority.officialUrl,
      description: authority.description,
      areaServed: authority.region,
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', itemPath: '/' },
      { name: 'Authorities', itemPath: '/authorities' },
      { name: authority.shortName, itemPath: `/authorities/${authority.slug}` },
    ]),
  ];

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(authorityJsonLd) }}
      />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Authorities', href: '/authorities' },
          { label: authority.shortName, href: `/authorities/${authority.slug}` },
        ]}
      />

      <header className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
          {authority.authorityType} &middot; {authority.region}
        </span>
        <h1
          id="main-heading"
          tabIndex={-1}
          className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          {displayName}
        </h1>
        <p className="mt-2 max-w-3xl text-base text-slate-700">{authority.description}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <OfficialSourceLink
            url={authority.officialUrl}
            label={`Official Portal: ${authority.officialDomain}`}
          />
        </div>
        {authority.publicEndpoints && authority.publicEndpoints.length > 0 ? (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Indexed Official Source Endpoints
            </h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {authority.publicEndpoints.map((ep) => (
                <li key={ep.url + (ep.code ?? '')}>
                  <OfficialSourceLink url={ep.url} label={ep.title} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </header>

      {opportunities.isSampleData ? <SamplePreviewBanner /> : null}

      <section aria-labelledby="authority-updates-heading" className="space-y-4">
        <h2 id="authority-updates-heading" className="text-xl font-bold text-slate-900">
          Published Opportunities &amp; Updates ({opportunities.total})
        </h2>
        <OpportunityList
          items={opportunities.items}
          apiError={opportunities.apiError}
          resetHref="/updates"
        />
        <Pagination
          basePath={`/authorities/${authority.slug}`}
          searchParams={{}}
          page={opportunities.page}
          totalPages={opportunities.totalPages}
        />
      </section>

      {allAuthorities.length > 1 ? <DisclaimerNotice /> : <DisclaimerNotice />}
    </div>
  );
}

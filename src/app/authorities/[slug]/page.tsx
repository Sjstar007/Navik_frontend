import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BadgeCheck, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { OfficialSourceLink } from '@/components/common/OfficialLinks';
import { Pagination } from '@/components/common/Pagination';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import {
  formatAuthorityDisplayName,
  formatIstDate,
  getLifecycleStatusMeta,
} from '@/lib/formatters';
import { fetchAllPublishedOpportunities, fetchAuthorityBySlug } from '@/lib/opportunities-service';
import { buildBreadcrumbJsonLd, serializeJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

function authorityLabel(authority: { name: string; shortName: string }) {
  const shortName = authority.shortName?.trim();
  const name = authority.name.trim().toLowerCase();
  return shortName && !name.startsWith(shortName.toLowerCase()) ? shortName : authority.name;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const authority = await fetchAuthorityBySlug(slug);
  if (!authority) return { title: 'Authority Not Found' };

  const displayName = formatAuthorityDisplayName({
    ...authority,
    shortName: authorityLabel(authority),
  });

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
  searchParams?: Promise<{ page?: string | string[]; status?: string }>;
}) {
  const [{ slug }, sp] = await Promise.all([
    params,
    searchParams ?? Promise.resolve({} as { page?: string | string[]; status?: string }),
  ]);
  const rawPage = Number(Array.isArray(sp.page) ? sp.page[0] : (sp.page ?? 1));
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const status = sp.status === 'RESULT_DECLARED' ? 'results' : sp.status;
  const [authority, opportunities] = await Promise.all([
    fetchAuthorityBySlug(slug),
    fetchAllPublishedOpportunities({ authority: slug }),
  ]);

  if (!authority) {
    notFound();
  }

  const displayName = formatAuthorityDisplayName({
    ...authority,
    shortName: authorityLabel(authority),
  });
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

  const href = `/authorities/${authority.slug}`;
  const shortName = authorityLabel(authority);
  const publishedCount =
    authority.publishedCount ?? (opportunities.apiError ? undefined : opportunities.total);
  const all = { id: '', label: 'All', items: opportunities.items };
  const filters = [
    all,
    {
      id: 'APPLICATION_OPEN',
      label: 'Application Open',
      items: opportunities.items.filter((item) => item.lifecycleStatus === 'APPLICATION_OPEN'),
    },
    {
      id: 'results',
      label: 'Results & Keys',
      items: opportunities.items.filter((item) =>
        ['RESULT_DECLARED', 'REVISED_RESULT', 'ANSWER_KEY_OUT'].includes(item.lifecycleStatus),
      ),
    },
  ];
  const selected = filters.find((filter) => filter.id === status) ?? all;
  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(selected.items.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const items = selected.items.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(authorityJsonLd) }}
      />
      <section className="border-b border-light-outline-variant">
        <div className="civic-container space-y-6 py-gutter-xl">
          <nav aria-label="Breadcrumb" className="font-stitch-mono text-mono-sm">
            <Link href="/" className="hover:underline">
              Home
            </Link>{' '}
            /{' '}
            <Link href="/authorities" className="hover:underline">
              Authorities
            </Link>{' '}
            / <span aria-current="page">{displayName}</span>
          </nav>
          <div className="grid items-start gap-gutter-xl lg:grid-cols-[2fr_1fr]">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 font-stitch-mono text-mono-sm text-light-on-surface-variant">
                <span className="uppercase">
                  {authority.authorityType} · {authority.region}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface-container px-2.5">
                  <BadgeCheck aria-hidden="true" className="size-4 text-orange" />
                  {authority.officialDomain}
                </span>
              </div>
              <h1
                id="main-heading"
                className="font-headline text-headline-lg-mobile md:text-display-lg"
              >
                {displayName}
              </h1>
              <p className="max-w-[62ch] text-body-lg text-light-on-surface-variant">
                {authority.description}
              </p>
              {publishedCount !== undefined && (
                <dl className="max-w-md border-t border-light-outline-variant pt-2">
                  <dt className="text-label-sm text-light-on-surface-variant">
                    Published listings
                  </dt>
                  <dd className="text-title-lg font-bold">{publishedCount}</dd>
                </dl>
              )}
            </div>
            <aside className="civic-card space-y-3">
              <p className="font-stitch-mono text-mono-sm uppercase text-light-on-surface-variant">
                Official Authority Portal
              </p>
              <h2 className="text-title-md">{authority.officialDomain}</h2>
              <p className="text-body-md text-light-on-surface-variant">
                Visit the official portal for applications, notices, and results.
              </p>
              <a
                href={authority.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="civic-button-primary w-full"
              >
                Visit Official {shortName === authority.name ? 'Authority' : shortName} Portal
                <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              {authority.slug === 'ssc' && (
                <Link
                  href="/guides/ssc-otr-and-exam-stages-overview"
                  className="block text-label-sm text-light-primary hover:underline"
                >
                  Read guide: SSC OTR &amp; Exam Stages →
                </Link>
              )}
              {!!authority.publicEndpoints?.length && (
                <ul className="flex flex-wrap gap-2">
                  {authority.publicEndpoints.map((endpoint) => (
                    <li key={endpoint.url + (endpoint.code ?? '')}>
                      <OfficialSourceLink url={endpoint.url} label={endpoint.title} />
                    </li>
                  ))}
                </ul>
              )}
            </aside>
          </div>
        </div>
      </section>
      <section className="border-b border-light-outline-variant">
        <div className="civic-container space-y-5 py-gutter-xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">
                Opportunities by {shortName}
              </h2>
              <p className="mt-1 text-body-md text-light-on-surface-variant">
                Active and recent notifications traced to {authority.officialDomain}.
              </p>
            </div>
            <nav aria-label="Filter authority opportunities" className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <Link
                  key={filter.id}
                  href={filter.id ? `${href}?status=${filter.id}` : href}
                  aria-current={selected.id === filter.id ? 'true' : undefined}
                  className={`rounded-full border px-4 py-1.5 text-label-sm ${selected.id === filter.id ? 'border-dark-ink bg-dark-ink text-white' : 'border-light-outline-variant bg-white'}`}
                >
                  {filter.label}
                  {!opportunities.apiError && ` (${filter.items.length})`}
                </Link>
              ))}
            </nav>
          </div>
          {opportunities.isSampleData && <SamplePreviewBanner />}
          {opportunities.apiError ? (
            <p role="status" className="civic-card">
              Listings are temporarily unavailable. Try again shortly.
            </p>
          ) : items.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((item) => {
                const deadline = formatIstDate(item.applicationCloseAt);
                const open = item.lifecycleStatus === 'APPLICATION_OPEN';
                const result =
                  item.lifecycleStatus === 'RESULT_DECLARED' ||
                  item.lifecycleStatus === 'REVISED_RESULT';
                return (
                  <article key={item.id} className="civic-card flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-stitch-mono text-mono-sm uppercase text-light-on-surface-variant">
                        {shortName} · {item.qualification || item.region}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-label-sm ${open ? 'border-light-secondary bg-verified-tint text-light-secondary' : result ? 'border-orange-border bg-orange-tint text-dark-ink' : 'border-transparent bg-light-primary-container text-light-primary'}`}
                      >
                        {getLifecycleStatusMeta(item.lifecycleStatus).label}
                      </span>
                    </div>
                    <h3 className="text-title-lg">{item.title}</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-body-md text-light-on-surface-variant">
                      {item.feeSummary && <span>Fee: {item.feeSummary}</span>}
                      {deadline && (
                        <span>
                          {open ? 'Ends' : 'Application deadline'} {deadline}
                        </span>
                      )}
                    </div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-light-outline-variant pt-3">
                      <span className="inline-flex items-center gap-1 text-label-sm">
                        {item.confidenceStatus === 'VERIFIED' && (
                          <>
                            <BadgeCheck aria-hidden="true" className="size-4 text-orange" />{' '}
                            Verified ·{' '}
                          </>
                        )}
                        {authority.officialDomain}
                      </span>
                      <Link
                        href={`/opportunities/${item.slug}`}
                        className="inline-flex items-center gap-1 text-label-lg text-light-primary hover:underline"
                      >
                        View Fact Sheet <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="civic-card">No opportunities match this filter.</p>
          )}
          {!opportunities.apiError && (
            <Pagination
              basePath={href}
              searchParams={{ status: selected.id || undefined }}
              page={currentPage}
              totalPages={totalPages}
            />
          )}
        </div>
      </section>
    </>
  );
}

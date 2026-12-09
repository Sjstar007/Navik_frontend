import Link from 'next/link';
import { BadgeCheck, Search } from 'lucide-react';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import { ErrorState } from '@/components/common/States';
import type { RawSearchParams } from '@/components/opportunities/ListingHubView';
import { civicCatalog, civicSubcategoryMatches } from '@/lib/civic-catalog';
import { formatIstDate, getLifecycleStatusMeta } from '@/lib/formatters';
import {
  fetchActiveCampaigns,
  fetchAllPublishedOpportunities,
  fetchRegions,
} from '@/lib/opportunities-service';
import {
  matchesDirectorySelection,
  statuses,
  types,
  type DirectoryFacet,
} from '@/lib/civic-directory-filters';
import { DirectoryFilterDialog } from './DirectoryFilterDialog';
import { CivicCampaignLink } from './CivicCampaignLink';

export default async function OpportunitiesPage({
  searchParams,
  basePath,
}: {
  searchParams: Promise<RawSearchParams>;
  basePath: string;
}) {
  const raw = await searchParams;
  function read(name: string) {
    const value = raw[name];
    return (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
  }

  const q = read('q');
  const region = read('region');
  const categoryId = read('category');
  const sub = read('sub');
  const type = read('type');
  const status = statuses.find(([id]) => id === read('status'))?.[0];
  const category = civicCatalog.find(
    (group) => group.id === categoryId || group.sub.some(([id]) => id === sub),
  );
  const subcategory = category?.sub.find(([id]) => id === sub);
  const verified = read('verified') === '1' ? '1' : undefined;
  const filters = {
    q,
    region,
    status,
    category: category?.id,
    sub: subcategory?.[0],
    type,
    verified,
  };
  function href(patch: Partial<typeof filters> & { page?: string }) {
    const params = new URLSearchParams();
    Object.entries({ ...filters, ...patch }).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return params.size ? `${basePath}?${params}` : basePath;
  }

  const [inventory, regions, campaigns] = await Promise.all([
    fetchAllPublishedOpportunities({ q, region, sort: 'updated' }),
    fetchRegions(),
    fetchActiveCampaigns('SEARCH_SIDEBAR'),
  ]);
  const facets = inventory.items.map((item): DirectoryFacet => {
    const groups = civicCatalog.filter((group) => group.match(item));
    return {
      categories: groups.map((group) => group.id),
      subcategories: groups.flatMap((group) =>
        group.sub
          .filter(([, , pattern]) => civicSubcategoryMatches(item, pattern))
          .map(([id]) => id),
      ),
      status: item.lifecycleStatus,
      type: item.opportunityType,
      verified: item.confidenceStatus === 'VERIFIED',
    };
  });
  const matching = inventory.items.filter((_, index) =>
    matchesDirectorySelection(facets[index]!, filters),
  );
  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(matching.length / pageSize));
  const requestedPage = Number(read('page') ?? 1);
  const page = Number.isFinite(requestedPage)
    ? Math.max(1, Math.min(totalPages, Math.floor(requestedPage)))
    : 1;
  const items = matching.slice((page - 1) * pageSize, page * pageSize);
  const inputClass =
    'w-full rounded-stitch-md border border-light-outline-variant bg-white px-4 py-2.5 text-body-md';

  return (
    <>
      <section className="border-b border-light-outline-variant">
        <div className="mx-auto max-w-[1200px] space-y-4 px-gutter-md py-gutter-xl md:px-page-margin">
          <nav
            aria-label="Breadcrumb"
            className="font-stitch-mono text-mono-sm text-light-on-surface-variant"
          >
            <Link href="/" className="hover:underline">
              Home
            </Link>{' '}
            / Opportunities
          </nav>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1
                id="main-heading"
                className="font-headline text-headline-lg-mobile md:text-display-lg"
              >
                Verified Opportunities
              </h1>
              <p className="mt-1 text-body-lg text-light-on-surface-variant">
                Filter government jobs, exams, admit cards, results, and scholarships. Every listing
                links straight to its official notice.
              </p>
            </div>
            {!inventory.apiError && (
              <p className="font-stitch-mono text-mono-sm">
                Showing {items.length} of {matching.length} opportunities
              </p>
            )}
          </div>
          <form
            key={href({})}
            action={basePath}
            className="grid gap-4 lg:grid-cols-[2fr_1fr_1fr]"
            role="search"
          >
            {Object.entries({ category: category?.id, sub: subcategory?.[0], type, verified }).map(
              ([key, value]) => value && <input type="hidden" key={key} name={key} value={value} />,
            )}
            <div className="flex items-center gap-2 rounded-stitch-md border border-light-outline-variant bg-white p-1.5">
              <Search
                className="civic-icon ml-2 text-light-on-surface-variant"
                aria-hidden="true"
              />
              <input
                name="q"
                type="search"
                defaultValue={q}
                aria-label="Filter opportunities by title, authority, or notice number"
                placeholder="Search SSC CGL, IBPS PO, RRB, Rajasthan…"
                className="min-w-0 flex-1 px-1 py-2 text-body-md"
              />
              <DirectoryFilterDialog
                basePath={basePath}
                selection={filters}
                facets={inventory.apiError ? null : facets}
              />
              <button type="submit" className="sr-only">
                Search opportunities
              </button>
            </div>
            <select
              name="region"
              aria-label="Region"
              defaultValue={region ?? ''}
              className={inputClass}
            >
              <option value="">All India &amp; States</option>
              {regions.map(({ name }) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <select
              name="status"
              aria-label="Lifecycle status"
              defaultValue={status ?? ''}
              className={inputClass}
            >
              <option value="">All Lifecycle Stages</option>
              {statuses.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </form>
        </div>
      </section>
      <section className="border-b border-light-outline-variant">
        <div className="mx-auto max-w-[1200px] space-y-6 px-gutter-md py-gutter-xl md:px-page-margin">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <nav aria-label="Opportunity types" className="flex flex-wrap gap-2">
              {[{ id: undefined, label: 'All Types' }, ...types].map(({ id, label }) => (
                <Link
                  key={label}
                  href={href({ type: id })}
                  aria-current={type === id ? 'true' : undefined}
                  className={`rounded-full border px-4 py-1.5 text-label-sm ${type === id ? 'border-dark-ink bg-dark-ink text-white' : 'border-light-outline-variant bg-white'}`}
                >
                  {label}
                </Link>
              ))}
            </nav>
            {Object.values(filters).some(Boolean) && (
              <Link href={basePath} className="text-label-lg text-light-primary hover:underline">
                Reset all filters
              </Link>
            )}
          </div>
          <nav
            aria-label="Opportunity categories"
            className="flex flex-wrap gap-x-6 gap-y-2 border-b border-light-outline-variant"
          >
            {[{ id: undefined, tab: 'All Categories' }, ...civicCatalog].map(({ id, tab }) => (
              <Link
                key={tab}
                href={href({ category: id, sub: undefined })}
                aria-current={category?.id === id ? 'true' : undefined}
                className={`border-b-2 pb-3 text-label-lg ${category?.id === id ? 'border-orange' : 'border-transparent text-light-on-surface-variant'}`}
              >
                {tab}
              </Link>
            ))}
          </nav>
          {subcategory && (
            <p className="text-label-lg">
              {subcategory[1]}{' '}
              <Link href={href({ sub: undefined })} className="ml-2 underline">
                Clear sub-category
              </Link>
            </p>
          )}
          {inventory.isSampleData && <SamplePreviewBanner />}
          {inventory.apiError ? (
            <ErrorState retryHref={href({})} />
          ) : items.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((item) => (
                <article key={item.id} className="civic-card flex flex-col justify-between gap-3">
                  <div className="flex flex-wrap justify-between gap-2 font-stitch-mono text-mono-sm uppercase text-light-on-surface-variant">
                    <span>
                      {item.category.replaceAll('-', ' ')} · {item.region}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-1 font-label text-label-sm normal-case ${item.lifecycleStatus === 'APPLICATION_OPEN' ? 'border-light-secondary/35 bg-verified-tint text-light-secondary' : item.lifecycleStatus === 'RESULT_DECLARED' ? 'border-orange-border bg-orange-tint text-dark-ink' : item.lifecycleStatus === 'ADMIT_CARD_OUT' ? 'border-light-primary-container bg-light-primary-container text-light-primary' : 'border-light-outline-variant bg-light-surface-container text-dark-ink'}`}
                    >
                      {getLifecycleStatusMeta(item.lifecycleStatus).label}
                    </span>
                  </div>
                  <h2 className="text-title-lg">{item.title}</h2>
                  <p className="text-body-md text-light-on-surface-variant">
                    {item.authorityName}
                    {item.applicationCloseAt
                      ? ` · Application deadline ${formatIstDate(item.applicationCloseAt)}`
                      : ''}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-light-outline-variant pt-3">
                    {item.confidenceStatus === 'VERIFIED' && (
                      <span className="inline-flex items-center gap-1 text-label-sm text-light-secondary">
                        <BadgeCheck size={16} className="text-orange" /> Verified source
                      </span>
                    )}
                    <Link
                      href={`/opportunities/${item.slug}`}
                      className="text-label-lg text-light-primary hover:underline"
                    >
                      View fact sheet →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-stitch-md border border-light-outline-variant bg-light-surface-container p-8 text-center">
              No opportunities match these filters.
            </p>
          )}
          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex flex-wrap items-center justify-between gap-3 border-t border-light-outline-variant pt-5"
            >
              <p className="font-stitch-mono text-mono-sm text-light-on-surface-variant">
                Page {page} of {totalPages} · {pageSize} listings per page
              </p>
              <div className="flex gap-2 text-label-sm">
                {page > 1 ? (
                  <Link
                    href={href({ page: page > 2 ? String(page - 1) : undefined })}
                    className="rounded-stitch border border-light-outline-variant bg-white px-4 py-2"
                  >
                    Previous
                  </Link>
                ) : (
                  <span
                    aria-disabled="true"
                    className="rounded-stitch border border-light-outline-variant bg-light-surface-container px-4 py-2"
                  >
                    Previous
                  </span>
                )}
                {page < totalPages ? (
                  <Link
                    href={href({ page: String(page + 1) })}
                    className="rounded-stitch border border-light-outline-variant bg-white px-4 py-2"
                  >
                    Next Page →
                  </Link>
                ) : (
                  <span
                    aria-disabled="true"
                    className="rounded-stitch border border-light-outline-variant bg-light-surface-container px-4 py-2"
                  >
                    Next Page
                  </span>
                )}
              </div>
            </nav>
          )}
        </div>
      </section>
      <section
        aria-label="Sponsored campaigns"
        className="border-b border-light-outline-variant bg-light-surface-container"
      >
        <div className="mx-auto max-w-[1200px] px-gutter-md py-gutter-lg md:px-page-margin">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="font-stitch-mono text-mono-sm uppercase text-light-on-surface-variant">
              Sponsored · Campaign Slot
            </span>
            <Link href="/contact" className="text-label-sm hover:underline">
              Sponsorship policy
            </Link>
          </div>
          <article className="flex flex-wrap items-center justify-between gap-4 rounded-stitch-md border border-light-outline-variant bg-white p-5">
            <div>
              <span className="rounded-stitch border border-orange-border bg-orange-tint px-2 py-1 font-stitch-mono text-mono-sm">
                AD SLOT 01 · DIRECTORY
              </span>
              <h2 className="mt-2 text-title-md">
                {campaigns[0]?.title ?? 'Reserve this campaign slot'}
              </h2>
              <p className="text-body-md text-light-on-surface-variant">
                {campaigns[0]?.description ?? 'Clearly labeled sponsorship placement.'}
              </p>
            </div>
            {campaigns[0] ? (
              <CivicCampaignLink campaign={campaigns[0]} />
            ) : (
              <Link href="/contact" className="civic-button-primary">
                Enquire about sponsorship
              </Link>
            )}
          </article>
        </div>
      </section>
    </>
  );
}

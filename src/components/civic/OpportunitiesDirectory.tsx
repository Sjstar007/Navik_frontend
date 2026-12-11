import { localizedPath, normalizePilotSearch, translate, type Locale } from '@/lib/localization';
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
  fetchHindiOpportunityTranslations,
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
  locale = 'en',
  heroTitle,
  heroSubtitle,
}: {
  searchParams: Promise<RawSearchParams>;
  basePath: string;
  locale?: Locale;
  heroTitle?: string;
  heroSubtitle?: string;
}) {
  const t = (text: string) => translate(locale, text);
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
    fetchAllPublishedOpportunities({ q: q && normalizePilotSearch(q), region, sort: 'updated' }),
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
  const hindi =
    locale === 'hi'
      ? await fetchHindiOpportunityTranslations(items.map((item) => item.slug))
      : null;
  const inputClass =
    'w-full rounded-stitch-md border border-light-outline-variant bg-white px-4 py-2.5 text-body-md';

  return (
    <>
      <section className="border-b border-light-outline-variant">
        <div className="mx-auto max-w-[1200px] space-y-4 px-gutter-md py-gutter-xl md:px-page-margin">
          <nav
            aria-label={t('Breadcrumb')}
            className="font-stitch-mono text-mono-sm text-light-on-surface-variant"
          >
            <Link href={localizedPath('/', locale)} className="hover:underline">
              {t('Home')}
            </Link>{' '}
            / {t('Opportunities')}
          </nav>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1
                id="main-heading"
                className="font-headline text-headline-lg-mobile md:text-display-lg"
              >
                {heroTitle ?? t('Verified Opportunities')}
              </h1>
              <p className="mt-1 text-body-lg text-light-on-surface-variant">
                {heroSubtitle ??
                  t(
                    'Filter government jobs, exams, admit cards, results, and scholarships. Every listing links straight to its official notice.',
                  )}
              </p>
              {basePath === '/' && locale === 'en' && (
                <nav
                  aria-label="Popular exam sections"
                  className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-label-sm text-light-primary"
                >
                  <Link href="/jobs" className="hover:underline">
                    Sarkari Naukri &amp; Govt Jobs 2026
                  </Link>
                  <Link href="/admit-cards" className="hover:underline">
                    Admit Card
                  </Link>
                  <Link href="/answer-keys" className="hover:underline">
                    Answer Key
                  </Link>
                  <Link href="/results" className="hover:underline">
                    Sarkari Result &amp; Cut Off
                  </Link>
                  <Link href="/past-papers" className="hover:underline">
                    Syllabus &amp; Previous Year Papers
                  </Link>
                </nav>
              )}
            </div>
            {!inventory.apiError && (
              <p className="font-stitch-mono text-mono-sm">
                {locale === 'hi'
                  ? `${matching.length} में से ${items.length} अवसर`
                  : `Showing ${items.length} of ${matching.length} opportunities`}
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
                aria-label={t('Filter opportunities by title, authority, or notice number')}
                placeholder={t('Search SSC CGL, IBPS PO, RRB, Rajasthan…')}
                className="min-w-0 flex-1 px-1 py-2 text-body-md"
              />
              <DirectoryFilterDialog
                basePath={basePath}
                selection={filters}
                locale={locale}
                facets={inventory.apiError ? null : facets}
              />
              <button type="submit" className="sr-only">
                {t('Search opportunities')}
              </button>
            </div>
            <select
              name="region"
              aria-label={t('Region')}
              defaultValue={region ?? ''}
              className={inputClass}
            >
              <option value="">{t('All India & States')}</option>
              {regions.map(({ name }) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <select
              name="status"
              aria-label={t('Lifecycle status')}
              defaultValue={status ?? ''}
              className={inputClass}
            >
              <option value="">{t('All Lifecycle Stages')}</option>
              {statuses.map(([id, label]) => (
                <option key={id} value={id}>
                  {t(label)}
                </option>
              ))}
            </select>
          </form>
        </div>
      </section>
      <section className="border-b border-light-outline-variant">
        <div className="mx-auto max-w-[1200px] space-y-6 px-gutter-md py-gutter-xl md:px-page-margin">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <nav aria-label={t('Opportunity types')} className="flex flex-wrap gap-2">
              {[{ id: undefined, label: 'All Types' }, ...types].map(({ id, label }) => (
                <Link
                  key={t(label)}
                  href={href({ type: id })}
                  aria-current={type === id ? 'true' : undefined}
                  className={`rounded-full border px-4 py-1.5 text-label-sm ${type === id ? 'border-dark-ink bg-dark-ink text-white' : 'border-light-outline-variant bg-white'}`}
                >
                  {t(label)}
                </Link>
              ))}
            </nav>
            {Object.values(filters).some(Boolean) && (
              <Link href={basePath} className="text-label-lg text-light-primary hover:underline">
                {t('Reset all filters')}
              </Link>
            )}
          </div>
          <nav
            aria-label={t('Opportunity categories')}
            className="flex flex-wrap gap-x-6 gap-y-2 border-b border-light-outline-variant"
          >
            {[{ id: undefined, tab: 'All Categories' }, ...civicCatalog].map(({ id, tab }) => (
              <Link
                key={t(tab)}
                href={href({ category: id, sub: undefined })}
                aria-current={category?.id === id ? 'true' : undefined}
                className={`border-b-2 pb-3 text-label-lg ${category?.id === id ? 'border-orange' : 'border-transparent text-light-on-surface-variant'}`}
              >
                {t(tab)}
              </Link>
            ))}
          </nav>
          {subcategory && (
            <p className="text-label-lg">
              {subcategory[1]}{' '}
              <Link href={href({ sub: undefined })} className="ml-2 underline">
                {t('Clear sub-category')}
              </Link>
            </p>
          )}
          {inventory.isSampleData && <SamplePreviewBanner />}
          {inventory.apiError ? (
            locale === 'hi' ? (
              <p role="status" className="civic-card">
                {t('Listings are temporarily unavailable. Try again shortly.')}
              </p>
            ) : (
              <ErrorState retryHref={href({})} />
            )
          ) : items.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((item) => (
                <article key={item.id} className="civic-card flex flex-col justify-between gap-3">
                  <div className="flex flex-wrap justify-between gap-2 font-stitch-mono text-mono-sm uppercase text-light-on-surface-variant">
                    <span>
                      {item.category.replaceAll('-', ' ')} · {t(item.region)}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-1 font-label text-label-sm normal-case ${item.lifecycleStatus === 'APPLICATION_OPEN' ? 'border-light-secondary/35 bg-verified-tint text-light-secondary' : item.lifecycleStatus === 'RESULT_DECLARED' ? 'border-orange-border bg-orange-tint text-dark-ink' : item.lifecycleStatus === 'ADMIT_CARD_OUT' ? 'border-light-primary-container bg-light-primary-container text-light-primary' : 'border-light-outline-variant bg-light-surface-container text-dark-ink'}`}
                    >
                      {t(getLifecycleStatusMeta(item.lifecycleStatus).label)}
                    </span>
                  </div>
                  <h2 lang={hindi?.has(item.slug) ? 'hi' : 'en'} className="text-title-lg">
                    {hindi?.get(item.slug)?.title ?? item.title}
                  </h2>
                  {hindi?.get(item.slug)?.summary && (
                    <p
                      lang="hi"
                      className="line-clamp-2 text-body-md text-light-on-surface-variant"
                    >
                      {hindi.get(item.slug)?.summary}
                    </p>
                  )}
                  <p className="text-body-md text-light-on-surface-variant">
                    <span lang="en">{item.authorityName}</span>
                    {item.applicationCloseAt
                      ? ` · ${t('Application deadline')} ${formatIstDate(item.applicationCloseAt)}`
                      : ''}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-light-outline-variant pt-3">
                    {item.confidenceStatus === 'VERIFIED' && (
                      <span className="inline-flex items-center gap-1 text-label-sm text-light-secondary">
                        <BadgeCheck size={16} className="text-orange" /> {t('Verified source')}
                      </span>
                    )}
                    <Link
                      href={localizedPath(`/opportunities/${item.slug}`, locale)}
                      className="text-label-lg text-light-primary hover:underline"
                    >
                      {t('View fact sheet →')}
                      {locale === 'hi' &&
                        !hindi?.has(item.slug) &&
                        ` · ${t('Available in English')}`}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-stitch-md border border-light-outline-variant bg-light-surface-container p-8 text-center">
              {t('No opportunities match these filters.')}
            </p>
          )}
          {totalPages > 1 && (
            <nav
              aria-label={t('Pagination')}
              className="flex flex-wrap items-center justify-between gap-3 border-t border-light-outline-variant pt-5"
            >
              <p className="font-stitch-mono text-mono-sm text-light-on-surface-variant">
                {locale === 'hi'
                  ? `पृष्ठ ${page} / ${totalPages} · प्रति पृष्ठ ${pageSize} सूचियाँ`
                  : `Page ${page} of ${totalPages} · ${pageSize} listings per page`}
              </p>
              <div className="flex gap-2 text-label-sm">
                {page > 1 ? (
                  <Link
                    href={href({ page: page > 2 ? String(page - 1) : undefined })}
                    className="rounded-stitch border border-light-outline-variant bg-white px-4 py-2"
                  >
                    {t('Previous')}
                  </Link>
                ) : (
                  <span
                    aria-disabled="true"
                    className="rounded-stitch border border-light-outline-variant bg-light-surface-container px-4 py-2"
                  >
                    {t('Previous')}
                  </span>
                )}
                {page < totalPages ? (
                  <Link
                    href={href({ page: String(page + 1) })}
                    className="rounded-stitch border border-light-outline-variant bg-white px-4 py-2"
                  >
                    {t('Next Page →')}
                  </Link>
                ) : (
                  <span
                    aria-disabled="true"
                    className="rounded-stitch border border-light-outline-variant bg-light-surface-container px-4 py-2"
                  >
                    {t('Next Page')}
                  </span>
                )}
              </div>
            </nav>
          )}
        </div>
      </section>
      <section
        aria-label={t('Sponsored campaigns')}
        className="border-b border-light-outline-variant bg-light-surface-container"
      >
        <div className="mx-auto max-w-[1200px] px-gutter-md py-gutter-lg md:px-page-margin">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="font-stitch-mono text-mono-sm uppercase text-light-on-surface-variant">
              {t('Sponsored · Campaign Slot')}
            </span>
            <Link href="/contact" className="text-label-sm hover:underline">
              {t('Sponsorship policy')}
            </Link>
          </div>
          <article className="flex flex-wrap items-center justify-between gap-4 rounded-stitch-md border border-light-outline-variant bg-white p-5">
            <div>
              <span className="rounded-stitch border border-orange-border bg-orange-tint px-2 py-1 font-stitch-mono text-mono-sm">
                {t('AD SLOT 01 · DIRECTORY')}
              </span>
              <h2 className="mt-2 text-title-md">
                {campaigns[0]?.title ?? t('Reserve this campaign slot')}
              </h2>
              <p className="text-body-md text-light-on-surface-variant">
                {campaigns[0]?.description ?? t('Clearly labeled sponsorship placement.')}
              </p>
            </div>
            {campaigns[0] ? (
              <CivicCampaignLink campaign={campaigns[0]} />
            ) : (
              <Link href="/contact" className="civic-button-primary">
                {t('Enquire about sponsorship')}
              </Link>
            )}
          </article>
        </div>
      </section>
    </>
  );
}

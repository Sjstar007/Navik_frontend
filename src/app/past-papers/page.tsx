import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink, Search } from 'lucide-react';
import { Pagination } from '@/components/common/Pagination';
import {
  fetchAuthorities,
  fetchOpportunities,
  fetchOpportunityBySlug,
} from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Official Previous-Year Question Papers',
  description: 'Find official previous-year exam papers by exam or conducting authority.',
  alternates: { canonical: '/past-papers' },
};

export default async function PastPapersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; authority?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q.trim() : '';
  const authorities = await fetchAuthorities();
  const authority = authorities.find(({ slug }) => slug === params.authority);
  const page = Math.max(1, Math.floor(Number(params.page) || 1));
  const results = await fetchOpportunities({
    q: q || undefined,
    authority: authority?.slug,
    withPapers: true,
    page,
    pageSize: 6,
  });
  const details = await Promise.allSettled(
    results.items.map(({ slug }) => fetchOpportunityBySlug(slug)),
  );
  const failures = details.some((result) => result.status === 'rejected');
  const groups = details.flatMap((result) => {
    if (result.status !== 'fulfilled') return [];
    const item = result.value.item;
    const papers = item?.previousYearPapers?.filter(({ paperUrl }) =>
      /^https?:\/\//i.test(paperUrl),
    );
    return item && papers?.length ? [{ item, papers }] : [];
  });

  return (
    <>
      <section className="border-b border-light-outline-variant">
        <div className="civic-container py-gutter-xl">
          <nav aria-label="Breadcrumb" className="font-stitch-mono text-mono-sm">
            <Link href="/" className="hover:underline">
              Home
            </Link>{' '}
            / Past Papers
          </nav>
          <h1
            id="main-heading"
            className="mt-gutter-md font-headline text-headline-lg-mobile md:text-display-lg"
          >
            Official Previous-Year Question Papers
          </h1>
          <p className="mt-gutter-sm text-body-lg text-light-on-surface-variant">
            Find past papers by exam or authority. Papers open directly on the official source.
          </p>
          <form
            action="/past-papers"
            role="search"
            className="mt-gutter-lg grid items-stretch gap-gutter-md md:grid-cols-[2fr_1fr_auto]"
          >
            <label className="civic-input flex items-center gap-gutter-sm">
              <Search className="civic-icon" aria-hidden="true" />
              <span className="sr-only">Exam name</span>
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search by exam name…"
                className="min-w-0 flex-1"
              />
            </label>
            <select
              name="authority"
              aria-label="Conducting authority"
              defaultValue={authority?.slug ?? ''}
              className="civic-input"
            >
              <option value="">All authorities</option>
              {authorities.map(({ slug, name }) => (
                <option value={slug} key={slug}>
                  {name}
                </option>
              ))}
            </select>
            <button type="submit" className="civic-button-primary">
              Find papers
            </button>
          </form>
        </div>
      </section>
      <section aria-label="Paper results" className="border-b border-light-outline-variant">
        <div className="civic-container space-y-gutter-lg py-gutter-xl">
          {!q && !authority && (
            <div>
              <h2 className="font-headline text-headline-md">Browse official archives</h2>
              <div className="mt-gutter-md grid gap-gutter-md md:grid-cols-2">
                <article className="civic-card">
                  <h3 className="text-title-md">Union Public Service Commission</h3>
                  <p className="mt-2 text-body-md">
                    Civil Services, Defence Services, Engineering Services and other examinations.
                  </p>
                  <a
                    href="https://cms.upsc.gov.in/archived-exam-documents/question-papers/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="civic-button-secondary mt-4"
                  >
                    Open UPSC paper archive <ExternalLink className="civic-icon-small" />
                  </a>
                </article>
                <article className="civic-card">
                  <h3 className="text-title-md">Staff Selection Commission</h3>
                  <p className="mt-2 text-body-md">
                    Previous-year question paper resources on the official SSC website.
                  </p>
                  <a
                    href="https://ssc.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="civic-button-secondary mt-4"
                  >
                    Open SSC official website <ExternalLink className="civic-icon-small" />
                  </a>
                </article>
              </div>
            </div>
          )}
          <>
            <h2 className="font-headline text-headline-md">Papers linked on AvsarPath</h2>
            {(results.apiError || failures) && (
              <p role="status">Some paper links are temporarily unavailable. Try again shortly.</p>
            )}
            {!groups.length && !results.apiError && (
              <p className="civic-card text-body-md">
                No papers match this search. Try another exam or authority.
              </p>
            )}
            {groups.map(({ item, papers }) => (
              <article key={item.slug} className="civic-card">
                <h3 className="text-title-lg">
                  <Link href={`/opportunities/${item.slug}`} className="hover:underline">
                    {item.title}
                  </Link>
                </h3>
                <p className="text-body-md text-light-on-surface-variant">{item.authorityName}</p>
                <ul className="mt-gutter-md grid gap-gutter-sm md:grid-cols-2">
                  {papers.map((paper) => (
                    <li key={paper.id}>
                      <a
                        href={paper.paperUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="civic-button-secondary text-left"
                      >
                        {paper.year} · {paper.title}
                        <ExternalLink className="civic-icon-small" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
            <Pagination
              basePath="/past-papers"
              page={page}
              totalPages={results.totalPages}
              searchParams={{ q, authority: authority?.slug }}
            />
          </>
        </div>
      </section>
    </>
  );
}

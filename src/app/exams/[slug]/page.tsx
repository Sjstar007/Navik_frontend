import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import Link from 'next/link';
import { Pagination } from '@/components/common/Pagination';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import { OpportunityList } from '@/components/opportunities/OpportunityList';
import { EXAM_DETAIL_HUBS } from '@/lib/catalog-config';
import { fetchOpportunities, fetchOpportunityBySlug } from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

const EXAM_HUBS = EXAM_DETAIL_HUBS;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const exam = EXAM_HUBS[slug];
  if (!exam) return { title: 'Exam Not Found' };

  return {
    title: exam.title,
    description: exam.description,
    alternates: { canonical: `/exams/${slug}` },
    openGraph: {
      url: `/exams/${slug}`,
      title: `${exam.title} - AvsarPath`,
      description: exam.description,
    },
  };
}

export default async function ExamDetailHubPage({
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
  const exam = EXAM_HUBS[slug];
  if (!exam) notFound();

  const rawPage = Number(Array.isArray(sp.page) ? sp.page[0] : (sp.page ?? 1));
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const result = await fetchOpportunities({ q: exam.query, page, pageSize: 12 });

  const { item: latest } = result.items[0]
    ? await fetchOpportunityBySlug(result.items[0].slug).catch(() => ({ item: null }))
    : { item: null };
  const papers = latest?.previousYearPapers ?? [];
  const href = `/exams/${slug}`;

  return (
    <>
      <section className="border-b border-light-outline-variant">
        <div className="mx-auto max-w-[1200px] space-y-4 px-gutter-md py-gutter-xl md:px-page-margin">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Exam Hubs', href: '/exams' },
              { label: exam.title, href },
            ]}
          />
          <p className="font-stitch-mono text-mono-sm uppercase text-light-on-surface-variant">
            Exam Hub
          </p>
          <h1
            id="main-heading"
            className="font-headline text-headline-lg-mobile md:text-display-lg"
          >
            {exam.title}
          </h1>
          <p className="max-w-2xl text-body-lg text-light-on-surface-variant">{exam.description}</p>
          <Link
            href="#pyq"
            className="inline-flex rounded-stitch bg-light-primary px-4 py-2 text-label-lg text-white"
          >
            Official Past Papers
          </Link>
        </div>
      </section>
      <section className="border-b border-light-outline-variant">
        <div className="mx-auto grid max-w-[1200px] gap-gutter-xl px-gutter-md py-gutter-xl md:px-page-margin lg:grid-cols-[2fr_1fr]">
          <div className="space-y-4">
            <h2 className="font-headline text-headline-md">Tracked Notification Cycles</h2>
            {result.isSampleData && <SamplePreviewBanner />}
            <OpportunityList items={result.items} apiError={result.apiError} resetHref="/exams" />
            <Pagination
              basePath={href}
              searchParams={{}}
              page={result.page}
              totalPages={result.totalPages}
            />
          </div>
          <aside className="self-start rounded-stitch-md border border-light-outline-variant bg-white p-5">
            <h2 className="font-headline text-headline-md">Exam Stages &amp; Registration</h2>
            <p className="mt-2 text-body-md text-light-on-surface-variant">
              Open a notification cycle to check the official registration requirements, application
              dates, and exam stages.
            </p>
            {slug === 'ssc-cgl' && (
              <Link
                href="/guides/ssc-otr-and-exam-stages-overview"
                className="mt-3 inline-block text-label-lg text-light-primary underline"
              >
                SSC One-Time Registration guide
              </Link>
            )}
          </aside>
        </div>
      </section>
      <section
        id="pyq"
        className="scroll-mt-24 border-b border-light-outline-variant bg-light-surface-container"
      >
        <div className="mx-auto max-w-[1200px] space-y-4 px-gutter-md py-gutter-xl md:px-page-margin">
          <h2 className="font-headline text-headline-md">Official Past Papers (PYQ)</h2>
          <p className="text-body-md text-light-on-surface-variant">
            Direct links to official authority archives.
          </p>
          {papers.length > 0 ? (
            <ul className="grid gap-4 md:grid-cols-2">
              {papers.map((paper) => (
                <li
                  key={paper.paperUrl}
                  className="rounded-stitch-md border border-light-outline-variant bg-white p-5"
                >
                  <p className="font-stitch-mono text-mono-sm">{paper.year}</p>
                  <h3 className="mt-2 text-title-md">{paper.title}</h3>
                  <a
                    href={paper.paperUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-label-lg text-light-primary underline"
                  >
                    Open official paper
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-body-md text-light-on-surface-variant">
              No official papers are linked for the featured cycle.
            </p>
          )}
        </div>
      </section>
    </>
  );
}

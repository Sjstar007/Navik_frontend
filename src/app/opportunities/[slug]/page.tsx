import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import { StatusBadge } from '@/components/common/StatusBadge';
import { VerificationLabel } from '@/components/common/VerificationLabel';
import { ImportantDates } from '@/components/opportunities/ImportantDates';
import { OpportunityCard } from '@/components/opportunities/OpportunityCard';
import { PreviousYearPapersSection } from '@/components/opportunities/PreviousYearPapersSection';
import { SourceProvenancePanel } from '@/components/opportunities/SourceProvenancePanel';
import { UpdateTimeline } from '@/components/opportunities/UpdateTimeline';
import {
  formatFieldOrNotStated,
  formatIstDate,
  extractHostname,
  getOpportunityTypeLabel,
} from '@/lib/formatters';
import { publicEnv } from '@/lib/env';
import { fetchOpportunities, fetchOpportunityBySlug } from '@/lib/opportunities-service';
import {
  buildBreadcrumbJsonLd,
  buildMetaDescription,
  buildOpportunityMetaTitle,
  getPublicOpportunitySummary,
  getPublicOpportunityTitle,
  sanitizePublicSummary,
  serializeJsonLd,
} from '@/lib/seo';
import { buildJobPostingJsonLd } from '@/lib/job-posting';

export const revalidate = 3600;

export async function generateStaticParams() {
  try {
    const result = await fetchOpportunities({ sort: 'updated', pageSize: 20 });
    if (result.apiError || result.isSampleData) return [];
    return result.items.map((item) => ({ slug: item.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { item } = await fetchOpportunityBySlug(slug);

  if (!item) {
    return { title: 'Exam Not Found' };
  }

  const publicTitle = getPublicOpportunityTitle(item);
  const title = buildOpportunityMetaTitle({
    title: publicTitle,
    vacancySummary: item.vacancySummary,
    lifecycleStatus: item.lifecycleStatus,
  });
  const cleanDescription = buildMetaDescription(getPublicOpportunitySummary(item), {
    title: publicTitle,
    authorityName: item.authorityName,
    region: item.region,
    vacancySummary: item.vacancySummary,
    applicationCloseAt: item.applicationCloseAt,
    importantDate: item.importantDate,
    importantDateLabel: item.importantDateLabel,
    lifecycleStatus: item.lifecycleStatus,
  });
  const fullTitle = `${title} - ${publicEnv.NEXT_PUBLIC_APP_NAME}`;

  return {
    title,
    description: cleanDescription,
    alternates: { canonical: `/opportunities/${item.slug}` },
    robots: item.isSamplePreview ? { index: false, follow: false } : undefined,
    openGraph: {
      url: `/opportunities/${item.slug}`,
      title: fullTitle,
      description: cleanDescription,
      type: 'article',
      publishedTime: item.sourcePublishedAt ?? item.publishedAt ?? undefined,
      modifiedTime: item.updatedAt ?? undefined,
      images: ['/opengraph-image'],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: cleanDescription,
      images: ['/opengraph-image'],
    },
  };
}

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { item, isSampleData } = await fetchOpportunityBySlug(slug);

  if (!item) {
    notFound();
  }

  const relatedResult = await fetchOpportunities({
    category: item.category,
    pageSize: 4,
  });
  const relatedOpportunities = relatedResult.items
    .filter((entry) => entry.slug !== item.slug)
    .slice(0, 3);

  const title = getPublicOpportunityTitle(item);
  const summary = getPublicOpportunitySummary(item);
  const summaryContext = {
    title,
    authorityName: item.authorityName,
    region: item.region,
    vacancySummary: item.vacancySummary,
    applicationCloseAt: item.applicationCloseAt,
    importantDate: item.importantDate,
    importantDateLabel: item.importantDateLabel,
    lifecycleStatus: item.lifecycleStatus,
  };
  const cleanSummary = sanitizePublicSummary(summary, summaryContext);
  const jobPostingJsonLd = buildJobPostingJsonLd(
    item,
    title,
    buildMetaDescription(summary, summaryContext),
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', itemPath: '/' },
    { name: 'Exams', itemPath: '/exams' },
    { name: item.authorityName, itemPath: `/authorities/${item.authoritySlug}` },
    { name: title, itemPath: `/opportunities/${item.slug}` },
  ]);

  const sourcePublished = formatIstDate(item.sourcePublishedAt);
  const addedAt = formatIstDate(item.publishedAt);
  const sourceDomain = extractHostname(item.officialSourceUrl);
  const panel = 'rounded-stitch-md border border-light-outline-variant bg-white p-5';

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      {jobPostingJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jobPostingJsonLd) }}
        />
      )}
      <section className="border-b border-light-outline-variant">
        <div className="mx-auto max-w-[1200px] space-y-4 px-gutter-md py-gutter-xl md:px-page-margin">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Opportunities', href: '/opportunities' },
              { label: title, href: `/opportunities/${item.slug}` },
            ]}
          />
          {(isSampleData || item.isSamplePreview) && <SamplePreviewBanner />}
          <div className="grid items-start gap-gutter-xl lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-stitch-mono text-mono-sm uppercase text-light-on-surface-variant">
                  {getOpportunityTypeLabel(item.opportunityType)} · {item.region}
                </span>
                <StatusBadge status={item.lifecycleStatus} />
                <VerificationLabel
                  confidence={item.confidenceStatus}
                  isTentative={item.isTentative}
                />
              </div>
              <h1
                id="main-heading"
                className="font-headline text-headline-lg-mobile md:text-display-lg"
              >
                {title}
              </h1>
              <p className="text-body-lg text-light-on-surface-variant">{cleanSummary}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-body-md text-light-on-surface-variant">
                <Link
                  href={`/authorities/${item.authoritySlug}`}
                  className="font-bold text-light-primary hover:underline"
                >
                  {item.authorityName}
                </Link>
                {item.noticeNumber && <span>Notice {item.noticeNumber}</span>}
                {sourcePublished && <span>Notice date {sourcePublished}</span>}
                {addedAt && <span>Added to AvsarPath {addedAt}</span>}
                {item.humanVerifiedAt && item.confidenceStatus === 'VERIFIED' && (
                  <Link href="/how-we-verify" className="underline">
                    Reviewed by the AvsarPath editorial team
                  </Link>
                )}
              </div>
            </div>
            <aside
              className={`${panel} space-y-4 lg:col-span-4`}
              aria-label="Official source actions"
            >
              <p className="font-stitch-mono text-mono-sm uppercase text-light-on-surface-variant">
                Official Source Actions
              </p>
              <h2 className="text-title-md">Official information at {sourceDomain}</h2>
              <p className="text-body-md text-light-on-surface-variant">
                Check the official portal for applications, notices and cycle updates.
              </p>
              <div className="grid gap-2">
                {item.officialActionUrl && item.officialActionUrl !== item.officialSourceUrl && (
                  <a
                    href={item.officialActionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-stitch bg-light-primary px-4 py-3 text-label-lg text-white"
                  >
                    {item.officialActionLabel || 'Official portal'}{' '}
                    <ExternalLink size={16} aria-hidden="true" />
                  </a>
                )}
                <a
                  href={item.officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-stitch border border-light-outline-variant px-4 py-3 text-label-lg hover:bg-light-surface-container"
                >
                  Official Notice <ExternalLink size={16} aria-hidden="true" />
                </a>
              </div>
              <Link
                href={`/contact?opportunity=${encodeURIComponent(item.slug)}`}
                className="text-label-sm text-light-primary underline"
              >
                Report an error
              </Link>
            </aside>
          </div>
        </div>
      </section>
      <section className="border-b border-light-outline-variant">
        <div className="mx-auto grid max-w-[1200px] gap-gutter-xl px-gutter-md py-gutter-xl md:px-page-margin lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <dl className="grid grid-cols-2 gap-4 rounded-stitch-md border border-light-outline-variant bg-light-surface-container p-5 sm:grid-cols-4">
              {[
                ['Vacancies', formatFieldOrNotStated(item.vacancySummary)],
                ['Age conditions', formatFieldOrNotStated(item.ageSummary)],
                ['Application deadline', formatIstDate(item.applicationCloseAt) ?? 'Not stated'],
                [
                  item.importantDateLabel ?? 'Key date',
                  formatIstDate(item.importantDate) ?? 'Not stated',
                ],
              ].map(([label, value], index) => (
                <div key={index}>
                  <dt className="text-label-sm text-light-on-surface-variant">{label}</dt>
                  <dd className="mt-1 text-body-md font-bold">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="grid gap-4 md:grid-cols-2">
              <section className={panel}>
                <h2 className="text-title-lg">Application Fee</h2>
                <p className="mt-2 text-body-md text-light-on-surface-variant">
                  {formatFieldOrNotStated(item.feeSummary)}
                </p>
              </section>
              <section className={panel}>
                <h2 className="text-title-lg">Eligibility Summary</h2>
                <p className="mt-2 text-body-md text-light-on-surface-variant">
                  {formatFieldOrNotStated(item.eligibilitySummary ?? item.qualification)}
                </p>
              </section>
            </div>
            <ImportantDates opportunity={item} />
            <UpdateTimeline events={item.events} corrigenda={item.corrigenda} />
            <PreviousYearPapersSection papers={item.previousYearPapers} examTitle={title} />
          </div>
          <aside
            className="space-y-5 lg:col-span-4"
            aria-label="Verification and related opportunities"
          >
            <SourceProvenancePanel opportunity={item} />
            <DisclaimerNotice opportunitySlug={item.slug} compact />
            {relatedOpportunities.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-title-md">Related Opportunities</h2>
                {relatedOpportunities.map((entry) => (
                  <OpportunityCard key={entry.id} opportunity={entry} headingLevel="h3" />
                ))}
              </section>
            )}
          </aside>
        </div>
      </section>
    </article>
  );
}

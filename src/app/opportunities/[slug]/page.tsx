import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { OfficialActionButton } from '@/components/common/OfficialLinks';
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
  formatIstDateTime,
  getOpportunityTypeLabel,
} from '@/lib/formatters';
import { fetchOpportunities, fetchOpportunityBySlug } from '@/lib/opportunities-service';
import { buildBreadcrumbJsonLd, buildMetaDescription, sanitizePublicSummary } from '@/lib/seo';

export const dynamic = 'force-dynamic';

function extractHeadlineMetric(rawValue: string | null | undefined, fallback: string): string {
  if (!rawValue) return fallback;
  const trimmed = rawValue.trim();
  if (!trimmed || /^not stated/i.test(trimmed)) return fallback;

  const rupeeMatch = trimmed.match(/(?:Rs\.?|₹)\s*[\d,]+/i);
  if (rupeeMatch?.[0]) return rupeeMatch[0];

  if (trimmed.length <= 28) return trimmed;
  return `${trimmed.slice(0, 26).trim()}…`;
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

  const cleanDescription = buildMetaDescription(item.summary, {
    title: item.title,
    authorityName: item.authorityName,
    region: item.region,
  });

  return {
    title: item.title,
    description: cleanDescription,
    alternates: { canonical: `/opportunities/${item.slug}` },
    robots: item.isSamplePreview ? { index: false, follow: false } : undefined,
    openGraph: {
      url: `/opportunities/${item.slug}`,
      title: `${item.title} - AvsarPath`,
      description: cleanDescription,
      type: 'article',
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

  const cleanSummary = sanitizePublicSummary(item.summary, {
    title: item.title,
    authorityName: item.authorityName,
    region: item.region,
  });

  const isRecruitmentJob =
    !item.isSamplePreview &&
    item.publicationStatus === 'PUBLISHED' &&
    item.lifecycleStatus !== 'CANCELLED' &&
    (item.opportunityType === 'JOB' ||
      item.opportunityType === 'APPRENTICESHIP' ||
      item.opportunityType === 'INTERNSHIP' ||
      item.opportunityType === 'FELLOWSHIP' ||
      /\b(recruitment|vacancy|vacancies|post|constable|officer|teacher|nurse|engineer|clerk|apprentice|sub-inspector|headmaster|principal)\b/i.test(
        item.title,
      ));

  const fallbackCycleDate =
    item.noticeYear && item.noticeYear < 2026
      ? `${item.noticeYear}-01-01T00:00:00.000Z`
      : (item.publishedAt ?? item.updatedAt);
  const schemaDatePosted = item.sourcePublishedAt ?? fallbackCycleDate;

  const jobPostingJsonLd = isRecruitmentJob
    ? {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: item.title,
        description: cleanSummary,
        datePosted: schemaDatePosted,
        validThrough: item.applicationCloseAt ?? undefined,
        employmentType: 'FULL_TIME',
        hiringOrganization: {
          '@type': 'Organization',
          name: item.authorityName,
          sameAs: item.officialSourceUrl,
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressRegion: item.region,
            addressCountry: 'IN',
          },
        },
        applicantLocationRequirements: {
          '@type': 'Country',
          name: 'IN',
        },
      }
    : null;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', itemPath: '/' },
    { name: 'Exams', itemPath: '/exams' },
    { name: item.authorityName, itemPath: `/authorities/${item.authoritySlug}` },
    { name: item.title, itemPath: `/opportunities/${item.slug}` },
  ]);

  const keyDate = formatIstDate(item.importantDate ?? item.applicationCloseAt);
  const openDate = formatIstDate(item.applicationOpenAt);
  const sourcePublished = formatIstDate(item.sourcePublishedAt);
  const verifiedAt = formatIstDateTime(item.humanVerifiedAt);
  const feeHeadline = extractHeadlineMetric(item.feeSummary, 'See notice');
  const qualificationHeadline = extractHeadlineMetric(
    item.qualification ?? item.eligibilitySummary,
    'See eligibility',
  );
  const papersCount = item.previousYearPapers?.length ?? 0;

  return (
    <article className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {jobPostingJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingJsonLd) }}
        />
      ) : null}

      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Select Exam', href: '/#select-exam' },
          { label: item.title, href: `/opportunities/${item.slug}` },
        ]}
      />

      {isSampleData || item.isSamplePreview ? <SamplePreviewBanner /> : null}

      {/* Minimalist Exam Header */}
      <header className="rounded-2xl border border-hairline bg-card p-6 shadow-2xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={item.lifecycleStatus} />
          <VerificationLabel confidence={item.confidenceStatus} isTentative={item.isTentative} />
          <span className="rounded-md bg-raised px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary">
            {getOpportunityTypeLabel(item.opportunityType)}
          </span>
        </div>

        <h1
          id="main-heading"
          tabIndex={-1}
          className="mt-4 max-w-4xl text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl"
        >
          {item.title}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink-secondary">
          <span>
            Authority:{' '}
            <Link
              href={`/authorities/${item.authoritySlug}`}
              className="font-semibold text-ink hover:text-ember-text hover:underline"
            >
              {item.authorityName}
            </Link>
          </span>
          <span aria-hidden="true" className="text-ink-muted">
            &bull;
          </span>
          <span>
            Region: <strong className="font-medium text-ink">{item.region}</strong>
          </span>
          {item.noticeNumber ? (
            <>
              <span aria-hidden="true" className="text-ink-muted">
                &bull;
              </span>
              <span>
                Notice: <strong className="font-medium text-ink">{item.noticeNumber}</strong>
              </span>
            </>
          ) : null}
          {sourcePublished ? (
            <>
              <span aria-hidden="true" className="text-ink-muted">
                &bull;
              </span>
              <span>
                Notice date:{' '}
                <strong className="tabular-nums font-medium text-ink">{sourcePublished}</strong>
              </span>
            </>
          ) : item.noticeYear ? (
            <>
              <span aria-hidden="true" className="text-ink-muted">
                &bull;
              </span>
              <span>
                Cycle:{' '}
                <strong className="tabular-nums font-medium text-ink">{item.noticeYear}</strong>
              </span>
            </>
          ) : null}
        </div>
      </header>

      {/* At-a-Glance 3-Card Exam Breakdown (adapted from s2.png via unslop) */}
      <section aria-label="Exam key highlights" className="grid gap-4 md:grid-cols-3">
        {/* Card 1: Application Fee */}
        <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-card p-5 shadow-2xs sm:p-6">
          <div>
            <span className="inline-flex items-center rounded-full border border-ember/25 bg-[#FDECE4] px-3 py-1 text-[11px] font-semibold text-ink">
              Application Fee
            </span>
            <p className="tabular-nums mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {feeHeadline}
            </p>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-ink-secondary">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                <span>{formatFieldOrNotStated(item.feeSummary)}</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                <span>Pay only on official portal ({item.authorityName})</span>
              </li>
            </ul>
          </div>
          <a
            href="#key-facts-heading"
            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-raised px-4 text-xs font-semibold text-ink transition-colors hover:bg-[#FDECE4]"
          >
            View full fee &amp; eligibility &darr;
          </a>
        </div>

        {/* Card 2: Key Exam Dates */}
        <div className="flex flex-col justify-between rounded-2xl border border-ember/35 bg-card p-5 shadow-[0_10px_28px_rgba(31,27,22,0.05)] sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full border border-control bg-raised px-3 py-1 text-[11px] font-semibold text-ink">
                Key Exam Dates
              </span>
              <span className="rounded-full bg-ember px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink">
                IST
              </span>
            </div>
            <p className="tabular-nums mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {keyDate ?? 'Check notice'}
            </p>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-ink-secondary">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                <span>
                  {item.importantDateLabel ?? 'Primary date'}:{' '}
                  <strong className="tabular-nums text-ink">{keyDate ?? 'Not stated'}</strong>
                </span>
              </li>
              {openDate ? (
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                  <span>
                    Opens: <strong className="tabular-nums text-ink">{openDate}</strong>
                  </span>
                </li>
              ) : null}
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                <span>
                  Notice date:{' '}
                  <strong className="tabular-nums text-ink">
                    {sourcePublished ?? 'Not stated'}
                  </strong>
                </span>
              </li>
            </ul>
          </div>
          <a
            href="#important-dates-heading"
            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-ember px-4 text-xs font-semibold text-ink transition-colors hover:bg-ember-hover"
          >
            Inspect full schedule &darr;
          </a>
        </div>

        {/* Card 3: Eligibility & Vacancies */}
        <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-card p-5 shadow-2xs sm:p-6">
          <div>
            <span className="inline-flex items-center rounded-full border border-teal-700/20 bg-teal-50/70 px-3 py-1 text-[11px] font-semibold text-teal-950">
              Eligibility &amp; Posts
            </span>
            <p className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {qualificationHeadline}
            </p>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-ink-secondary">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                <span>Vacancies: {formatFieldOrNotStated(item.vacancySummary)}</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                <span>Age: {formatFieldOrNotStated(item.ageSummary)}</span>
              </li>
            </ul>
          </div>
          <a
            href="#previous-papers-heading"
            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-raised px-4 text-xs font-semibold text-ink transition-colors hover:bg-[#FDECE4]"
          >
            {papersCount > 0 ? `Previous Year Papers (${papersCount}) ↓` : 'Exam stages & papers ↓'}
          </a>
        </div>
      </section>

      {/* Two-Column Editorial Body + Sticky Official Action Rail */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        {/* Left Main Editorial Flow */}
        <div className="min-w-0 space-y-6">
          {/* Plain-Language Summary */}
          <section
            aria-labelledby="summary-heading"
            className="rounded-xl border border-hairline bg-card p-5 sm:p-6"
          >
            <h2 id="summary-heading" className="text-base font-bold text-ink sm:text-lg">
              Exam Overview &amp; Selection Process
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary sm:text-base">
              {cleanSummary}
            </p>
          </section>

          {/* Key Verified Facts */}
          <section
            aria-labelledby="key-facts-heading"
            className="rounded-xl border border-hairline bg-card p-5 sm:p-6"
          >
            <div className="border-b border-hairline pb-3.5">
              <h2 id="key-facts-heading" className="text-base font-bold text-ink sm:text-lg">
                Key Verified Facts
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                Fields absent from the official notice are explicitly stated as unavailable rather
                than estimated.
              </p>
            </div>

            <dl className="divide-y divide-hairline text-sm">
              <div className="grid gap-1 py-3.5 sm:grid-cols-[200px_1fr] sm:items-baseline sm:gap-4">
                <dt className="text-xs font-medium text-ink-muted">
                  Eligibility &amp; Qualification
                </dt>
                <dd className="text-ink">{formatFieldOrNotStated(item.eligibilitySummary)}</dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-[200px_1fr] sm:items-baseline sm:gap-4">
                <dt className="text-xs font-medium text-ink-muted">Application Fee</dt>
                <dd className="text-ink">{formatFieldOrNotStated(item.feeSummary)}</dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-[200px_1fr] sm:items-baseline sm:gap-4">
                <dt className="text-xs font-medium text-ink-muted">Vacancies</dt>
                <dd className="text-ink">{formatFieldOrNotStated(item.vacancySummary)}</dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-[200px_1fr] sm:items-baseline sm:gap-4">
                <dt className="text-xs font-medium text-ink-muted">Age Conditions</dt>
                <dd className="text-ink">{formatFieldOrNotStated(item.ageSummary)}</dd>
              </div>
            </dl>
          </section>

          {/* Important Dates */}
          <ImportantDates opportunity={item} />

          {/* Previous Years' Question Papers */}
          <PreviousYearPapersSection papers={item.previousYearPapers} examTitle={item.title} />

          {/* Update / Corrigendum Timeline */}
          <UpdateTimeline events={item.events} corrigenda={item.corrigenda} />

          {/* Source and Verification Panel */}
          <SourceProvenancePanel opportunity={item} />
        </div>

        {/* Right Sticky Action & Snapshot Rail (Zero Ads Here) */}
        <aside aria-label="Official action and summary" className="space-y-4 lg:sticky lg:top-6">
          <div className="rounded-2xl border border-control bg-card p-5 shadow-[0_10px_28px_rgba(31,27,22,0.06)] sm:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Official Portal Action
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              Submit applications, download official PDFs, or check exam updates directly on the{' '}
              <strong className="font-semibold text-ink">{item.authorityName}</strong> website.
            </p>

            <div className="mt-4 flex flex-col">
              <OfficialActionButton
                url={item.officialActionUrl ?? item.officialSourceUrl}
                label={item.officialActionLabel}
              />
            </div>

            <dl className="mt-5 divide-y divide-hairline border-t border-hairline pt-2 text-xs">
              <div className="flex items-baseline justify-between gap-2 py-2.5">
                <dt className="text-ink-muted">{item.importantDateLabel ?? 'Key date'}</dt>
                <dd className="tabular-nums font-semibold text-ink">{keyDate ?? 'Not stated'}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-2 py-2.5">
                <dt className="text-ink-muted">Notice number</dt>
                <dd className="font-medium text-ink">{item.noticeNumber ?? 'Not stated'}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-2 py-2.5">
                <dt className="text-ink-muted">Human verified</dt>
                <dd className="tabular-nums font-medium text-ink">{verifiedAt ?? 'Pending'}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 text-xs">
              <a
                href="#source-verification-heading"
                className="font-semibold text-ink hover:text-ember-text hover:underline"
              >
                Source details &darr;
              </a>
              <Link
                href={`/contact?opportunity=${encodeURIComponent(item.slug)}`}
                className="font-medium text-ink-secondary hover:text-ink hover:underline"
              >
                Report correction
              </Link>
            </div>
          </div>

          <DisclaimerNotice opportunitySlug={item.slug} compact />
        </aside>
      </div>

      {/* Related Exams */}
      {relatedOpportunities.length > 0 ? (
        <section
          aria-labelledby="related-heading"
          className="space-y-4 border-t border-hairline pt-8"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 id="related-heading" className="text-lg font-bold text-ink sm:text-xl">
              Related Exams
            </h2>
            <Link
              href="/#select-exam"
              className="text-xs font-semibold text-ember-text hover:underline"
            >
              Browse all exams &rarr;
            </Link>
          </div>
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {relatedOpportunities.map((rel) => (
              <li key={rel.id}>
                <OpportunityCard opportunity={rel} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Full Disclaimer */}
      <DisclaimerNotice opportunitySlug={item.slug} />
    </article>
  );
}

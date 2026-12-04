import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { OfficialActionButton } from '@/components/common/OfficialLinks';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import { StatusBadge } from '@/components/common/StatusBadge';
import { VerificationLabel } from '@/components/common/VerificationLabel';
import { ImportantDates } from '@/components/opportunities/ImportantDates';
import { OpportunityCard } from '@/components/opportunities/OpportunityCard';
import { SourceProvenancePanel } from '@/components/opportunities/SourceProvenancePanel';
import { UpdateTimeline } from '@/components/opportunities/UpdateTimeline';
import { formatFieldOrNotStated, getOpportunityTypeLabel } from '@/lib/formatters';
import { fetchOpportunities, fetchOpportunityBySlug } from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { item } = await fetchOpportunityBySlug(slug);

  if (!item) {
    return { title: 'Opportunity Not Found' };
  }

  return {
    title: item.title,
    description: item.summary,
    alternates: { canonical: `/opportunities/${item.slug}` },
    robots: item.isSamplePreview ? { index: false, follow: false } : undefined,
    openGraph: {
      title: item.title,
      description: item.summary,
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

  const isEligibleOpenJob =
    !item.isSamplePreview &&
    item.publicationStatus === 'PUBLISHED' &&
    item.opportunityType === 'JOB' &&
    item.lifecycleStatus === 'APPLICATION_OPEN' &&
    Boolean(item.publishedAt);

  const jobPostingJsonLd = isEligibleOpenJob
    ? {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: item.title,
        description: item.summary,
        datePosted: item.publishedAt,
        validThrough: item.applicationCloseAt ?? undefined,
        hiringOrganization: {
          '@type': 'Organization',
          name: item.authorityName,
          sameAs: item.officialSourceUrl,
        },
        jobLocationType: 'TELECOMMUTE',
        applicantLocationRequirements: {
          '@type': 'Country',
          name: 'IN',
        },
      }
    : null;

  return (
    <article className="space-y-6">
      {jobPostingJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingJsonLd) }}
        />
      ) : null}

      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Updates', href: '/updates' },
          { label: item.title, href: `/opportunities/${item.slug}` },
        ]}
      />

      {isSampleData || item.isSamplePreview ? <SamplePreviewBanner /> : null}

      {/* 1. Title & Authority + 2. Lifecycle Status & Confidence Label */}
      <header className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={item.lifecycleStatus} />
          <VerificationLabel confidence={item.confidenceStatus} isTentative={item.isTentative} />
          <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {getOpportunityTypeLabel(item.opportunityType)}
          </span>
        </div>

        <h1
          id="main-heading"
          tabIndex={-1}
          className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          {item.title}
        </h1>

        <p className="mt-2 text-base font-medium text-slate-700">
          Conducting Authority:{' '}
          <Link
            href={`/authorities/${item.authoritySlug}`}
            className="text-blue-800 hover:underline"
          >
            {item.authorityName}
          </Link>{' '}
          &middot; Region: <span className="text-slate-900">{item.region}</span>
        </p>

        {/* 5. Official Action Link(s) prominently reachable */}
        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-5">
          <OfficialActionButton
            url={item.officialActionUrl ?? item.officialSourceUrl}
            label={item.officialActionLabel}
          />
          <p className="text-xs text-slate-600">
            Official action takes place exclusively on the authority&apos;s website.
          </p>
        </div>
      </header>

      {/* 3. Important Date Summary */}
      <ImportantDates opportunity={item} />

      {/* 4. Key Verified Facts */}
      <section
        aria-labelledby="key-facts-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <h2 id="key-facts-heading" className="text-lg font-bold text-slate-900">
          Key Verified Facts
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Fields absent from the official notice are explicitly marked as not stated rather than
          estimated.
        </p>

        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Eligibility &amp; Qualification
            </dt>
            <dd className="mt-1 text-slate-900">
              {formatFieldOrNotStated(item.eligibilitySummary)}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Application Fee
            </dt>
            <dd className="mt-1 text-slate-900">{formatFieldOrNotStated(item.feeSummary)}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Vacancies
            </dt>
            <dd className="mt-1 text-slate-900">{formatFieldOrNotStated(item.vacancySummary)}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Age Conditions
            </dt>
            <dd className="mt-1 text-slate-900">{formatFieldOrNotStated(item.ageSummary)}</dd>
          </div>
        </dl>
      </section>

      {/* 6. Plain-Language Summary */}
      <section
        aria-labelledby="summary-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <h2 id="summary-heading" className="text-lg font-bold text-slate-900">
          Summary
        </h2>
        <p className="mt-2 text-base leading-relaxed text-slate-800">{item.summary}</p>
      </section>

      {/* 7. Source and Verification Panel */}
      <SourceProvenancePanel opportunity={item} />

      {/* 8. Update / Corrigendum Timeline */}
      <UpdateTimeline events={item.events} corrigenda={item.corrigenda} />

      {/* 9. Related Opportunities */}
      {relatedOpportunities.length > 0 ? (
        <section aria-labelledby="related-heading" className="space-y-4">
          <h2 id="related-heading" className="text-xl font-bold text-slate-900">
            Related Opportunities
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {relatedOpportunities.map((rel) => (
              <li key={rel.id}>
                <OpportunityCard opportunity={rel} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* 10. Correction / Report Link & Disclaimer */}
      <DisclaimerNotice opportunitySlug={item.slug} />
    </article>
  );
}

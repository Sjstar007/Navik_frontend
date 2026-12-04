import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CorrectionReportForm } from '@/components/forms/CorrectionReportForm';
import type { RawSearchParams } from '@/components/opportunities/ListingHubView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact & Report a Correction',
  description:
    'Report an outdated date, broken official link, or factual correction to the Navik editorial team.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const resolved = await searchParams;
  const rawSlug = resolved.opportunity;
  const defaultSlug = Array.isArray(rawSlug) ? rawSlug[0] : (rawSlug ?? '');

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Contact & Corrections', href: '/contact' },
          ]}
        />
        <h1
          id="main-heading"
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          Contact &amp; Report a Correction
        </h1>
        <p className="mt-2 text-base text-slate-700">
          Help keep Navik accurate. Share any broken official URL, revised exam date, or corrigendum
          notice below.
        </p>
      </div>

      <CorrectionReportForm defaultOpportunitySlug={defaultSlug} />
    </div>
  );
}

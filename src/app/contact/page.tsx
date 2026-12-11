import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CorrectionReportForm } from '@/components/forms/CorrectionReportForm';
import type { RawSearchParams } from '@/components/opportunities/ListingHubView';

export const revalidate = 3600;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const resolved = await (searchParams ?? Promise.resolve({}));
  const hasQuery = Object.values(resolved).some((value) =>
    Array.isArray(value) ? value.some(Boolean) : Boolean(value?.trim()),
  );

  return {
    title: 'Contact & Report a Correction',
    description:
      'Report an outdated date, broken official link, or factual correction to the AvsarPath editorial team.',
    alternates: { canonical: '/contact' },
    robots: hasQuery ? { index: false, follow: true } : undefined,
    openGraph: {
      url: '/contact',
      title: 'Contact & Report a Correction - AvsarPath',
      description:
        'Report an outdated date, broken official link, or factual correction to the AvsarPath editorial team.',
    },
  };
}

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
          className="font-headline text-headline-lg-mobile md:text-display-lg"
        >
          Contact &amp; Report a Correction
        </h1>
        <p className="mt-2 text-base text-slate-700">
          Help keep AvsarPath accurate. Share any broken official URL, revised exam date, or
          corrigendum notice below.
        </p>
      </div>

      <CorrectionReportForm defaultOpportunitySlug={defaultSlug} />
    </div>
  );
}

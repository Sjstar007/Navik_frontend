import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { publicEnv } from '@/lib/env';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Terms governing use of the AvsarPath public opportunity discovery website.',
  alternates: { canonical: '/terms' },
  openGraph: {
    url: '/terms',
    title: 'Terms of Use - AvsarPath',
    description: 'Terms governing use of the AvsarPath public opportunity discovery website.',
  },
};

export default function TermsPage() {
  const appName = publicEnv.NEXT_PUBLIC_APP_NAME;

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Terms of Use', href: '/terms' },
        ]}
      />

      <div className="rounded-stitch-md border border-light-outline-variant bg-white p-6 sm:p-8 space-y-4">
        <h1
          id="main-heading"
          tabIndex={-1}
          className="font-headline text-headline-lg-mobile md:text-display-lg"
        >
          Terms of Use
        </h1>
        <p className="text-sm text-slate-700">
          {appName} provides independently written informational summaries and reference links to
          official Indian public portals.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
          <li>
            Official authority notifications always supersede summaries published on {appName}.
          </li>
          <li>
            Users are responsible for verifying eligibility, fees, and closing times on the official
            conducting authority portal before applying.
          </li>
          <li>
            Automated scraping, abusive traffic, or misleading redistribution of content is
            prohibited.
          </li>
        </ul>
      </div>

      <DisclaimerNotice />
    </article>
  );
}

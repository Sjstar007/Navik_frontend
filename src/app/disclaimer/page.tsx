import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { publicEnv } from '@/lib/env';

export const metadata: Metadata = {
  title: 'Disclaimer',
  description:
    'Important independent-platform disclaimer for AvsarPath. Not affiliated with any government department.',
  alternates: { canonical: '/disclaimer' },
  openGraph: {
    url: '/disclaimer',
    title: 'Disclaimer - AvsarPath',
    description:
      'Important independent-platform disclaimer for AvsarPath. Not affiliated with any government department.',
  },
};

export default function DisclaimerPage() {
  const appName = publicEnv.NEXT_PUBLIC_APP_NAME;

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Disclaimer', href: '/disclaimer' },
        ]}
      />

      <div className="rounded-stitch-md border border-light-outline-variant bg-white p-6 sm:p-8 space-y-4">
        <h1
          id="main-heading"
          tabIndex={-1}
          className="font-headline text-headline-lg-mobile md:text-display-lg"
        >
          Disclaimer
        </h1>
        <p className="text-base font-semibold text-slate-900">
          {appName} is an independent information platform — it is NOT a government website.
        </p>
        <p className="text-sm text-slate-700">
          {appName} is not affiliated with, endorsed by, or authorized by the Staff Selection
          Commission (SSC), IBPS, SBI, Railway Recruitment Boards (RRB), UPSC, NTA, state public
          service commissions (including RPSC and HSSC), or any central or state government
          ministry.
        </p>
        <p className="text-sm text-slate-700">
          All opportunity summaries are prepared for informational discovery only. While we verify
          details and display check timestamps, official notices may be amended or withdrawn by
          their respective authorities at any time. Always confirm final terms on the official
          website linked on each page; the official notice prevails.
        </p>
      </div>

      <DisclaimerNotice compact />
    </article>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';

export const metadata: Metadata = {
  title: 'Correction Policy',
  description:
    'How AvsarPath handles error reports, corrigenda, broken official links, and revision transparency.',
  alternates: { canonical: '/correction-policy' },
  openGraph: {
    url: '/correction-policy',
    title: 'Correction Policy - AvsarPath',
    description:
      'How AvsarPath handles error reports, corrigenda, broken official links, and revision transparency.',
  },
};

export default function CorrectionPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Correction Policy', href: '/correction-policy' },
        ]}
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
        <h1
          id="main-heading"
          tabIndex={-1}
          className="text-2xl font-bold text-slate-900 sm:text-3xl"
        >
          Correction Policy
        </h1>
        <p className="text-base text-slate-700">
          Public recruitment and scholarship notices change frequently through corrigenda, date
          extensions, or portal updates. AvsarPath treats corrections as a first-class editorial
          responsibility.
        </p>

        <h2 className="text-lg font-bold text-slate-900">How Corrections Work</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
          <li>
            Visitors can submit a correction report on any opportunity or via the Contact page.
          </li>
          <li>
            Reviewers verify the claim directly against the official conducting authority website.
          </li>
          <li>
            Confirmed corrections update the record and preserve revision/corrigendum history.
          </li>
          <li>Conflicting or unverified information is marked for review rather than guessed.</li>
        </ol>

        <div className="pt-2">
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center rounded-lg bg-ember px-4 text-sm font-semibold text-ink hover:bg-ember-hover"
          >
            Submit a Correction Report
          </Link>
        </div>
      </div>

      <DisclaimerNotice />
    </article>
  );
}

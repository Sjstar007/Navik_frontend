import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Data minimization and privacy commitments for visitors using AvsarPath.',
  alternates: { canonical: '/privacy' },
  openGraph: {
    url: '/privacy',
    title: 'Privacy Policy - AvsarPath',
    description: 'Data minimization and privacy commitments for visitors using AvsarPath.',
  },
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Privacy Policy', href: '/privacy' },
        ]}
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
        <h1
          id="main-heading"
          tabIndex={-1}
          className="text-2xl font-bold text-slate-900 sm:text-3xl"
        >
          Privacy Policy
        </h1>
        <p className="text-sm text-slate-700">
          AvsarPath follows privacy-by-default principles. Browsing public opportunity listings,
          search, and official source links does not require creating an account.
        </p>

        <h2 className="text-lg font-bold text-slate-900">Information We Do Not Collect</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          <li>Candidate roll numbers, registration numbers, or exam portal passwords.</li>
          <li>Date of birth, Aadhaar, PAN, or identity documents.</li>
          <li>Personal data for sale or third-party data brokerage.</li>
        </ul>

        <h2 className="text-lg font-bold text-slate-900">
          Correction Reports &amp; Operational Logs
        </h2>
        <p className="text-sm text-slate-700">
          If you submit a correction report and optionally include an email address, that email is
          used solely to follow up on the reported issue. Technical logs exclude personal query
          parameters and sensitive credentials.
        </p>
      </div>

      <DisclaimerNotice />
    </article>
  );
}

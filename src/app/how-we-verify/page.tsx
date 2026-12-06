import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';

export const metadata: Metadata = {
  title: 'How We Verify Information',
  description:
    'Editorial verification standards, confidence labels, machine check vs. human verification timestamps, and corrigendum tracking on AvsarPath.',
  alternates: { canonical: '/how-we-verify' },
  openGraph: {
    url: '/how-we-verify',
    title: 'How We Verify Information - AvsarPath',
    description:
      'Editorial verification standards, confidence labels, machine check vs. human verification timestamps, and corrigendum tracking on AvsarPath.',
  },
};

export default function HowWeVerifyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'How We Verify', href: '/how-we-verify' },
        ]}
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
        <h1
          id="main-heading"
          tabIndex={-1}
          className="text-2xl font-bold text-slate-900 sm:text-3xl"
        >
          How We Verify Information
        </h1>
        <p className="text-base text-slate-700">
          Trust comes before volume. Every opportunity published on AvsarPath must trace back to an
          official authority notice or portal.
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">1. Official Source Provenance</h2>
          <p className="text-sm text-slate-700">
            We record the conducting authority, official source URL, notice or advertisement
            reference number, and official publication date. Official links are always shown
            separately from AvsarPath navigation links.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            2. Machine Check vs. Human Verification
          </h2>
          <p className="text-sm text-slate-700">
            Every record tracks <strong>Last machine checked</strong> and{' '}
            <strong>Last human verified</strong> separately in India Standard Time (IST). Automated
            checks alone never publish or cancel an opportunity without editorial review.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            3. Confidence &amp; Missing Facts Policy
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
            <li>
              <strong>Confirmed:</strong> Material dates, status, and links have been verified
              against the official notice.
            </li>
            <li>
              <strong>Tentative:</strong> The official publisher itself labelled the schedule or
              calendar tentative/expected.
            </li>
            <li>
              <strong>Not stated in the source:</strong> Missing vacancy counts, fees, or dates are
              never guessed or displayed as zero.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">4. Corrigenda &amp; Revisions</h2>
          <p className="text-sm text-slate-700">
            When an authority issues a corrigendum or date extension, we preserve the original
            reference and append the corrigendum to the opportunity timeline so changes remain
            transparent.
          </p>
        </section>
      </div>

      <DisclaimerNotice />
    </article>
  );
}

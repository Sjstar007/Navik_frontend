import type { Metadata } from 'next';
import Link from 'next/link';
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
    <>
      <section className="border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-page-margin py-gutter-xl">
          <div className="flex flex-col gap-gutter-md max-w-3xl">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-gutter-xs font-stitch-mono text-mono-sm text-light-on-surface-variant"
            >
              <Link href="/" className="hover:text-light-on-surface">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-light-on-surface">How We Verify</span>
            </nav>

            <h1
              className="font-headline text-headline-lg-mobile md:text-display-lg text-light-on-surface text-balance"
              id="main-heading"
            >
              How AvsarPath Verifies Every Listing
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Every opportunity published on AvsarPath is traced to an official government notice or
              portal. We never copy notice text, never re-host PDFs, and never accept applications.
            </p>
          </div>
        </div>
      </section>
      <section className="border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-page-margin py-gutter-xl">
          <h2 className="font-headline text-headline-md text-light-on-surface mb-gutter-lg">
            Verification Status Labels
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
            <article className="h-full bg-light-surface-container-low border border-light-outline-variant rounded-stitch-md p-5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 font-label text-label-lg text-light-on-surface">
                  <span
                    className="material-symbols-outlined text-[18px] text-orange"
                    aria-hidden="true"
                  >
                    verified
                  </span>
                  Verified
                </span>
                <span className="font-stitch-mono text-mono-sm text-light-secondary">
                  PRIMARY TIER
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Every field—dates, fee exemptions, vacancies, eligibility, and apply URL—has been
                checked against the live official notification PDF on a government domain.
              </p>
            </article>

            <article className="h-full bg-light-surface-container-low border border-light-outline-variant rounded-stitch-md p-5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-lg text-light-on-surface">
                  Partially Verified
                </span>
                <span className="font-stitch-mono text-mono-sm text-light-primary">
                  SHORT NOTICE
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                An official short notice or calendar entry is live, while detailed fee or vacancy
                breakdowns await the full notification PDF.
              </p>
            </article>

            <article className="h-full bg-light-surface-container-low border border-light-outline-variant rounded-stitch-md p-5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-lg text-light-on-surface">Tentative</span>
                <span className="font-stitch-mono text-mono-sm text-light-on-surface-variant">
                  CALENDAR
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Based on an authority&apos;s annual exam calendar (such as UPSC or SSC annual
                schedules); exact application windows are subject to the formal notice.
              </p>
            </article>

            <article className="h-full bg-light-surface-container-low border border-light-outline-variant rounded-stitch-md p-5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-lg text-light-on-surface">Needs Review</span>
                <span className="font-stitch-mono text-mono-sm text-light-on-surface-variant">
                  STAGING
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Imported or flagged entries held in our editorial review queue. Listings in Needs
                Review are never shown as verified until checked.
              </p>
            </article>
          </div>
        </div>
      </section>
      <section
        id="correction-policy"
        className="bg-light-surface-container border-b border-light-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-page-margin py-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Correction Policy
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Official corrigendums can change exam dates, vacancy counts, or fee rules after
                initial publication. Every opportunity page includes a &ldquo;Report an error&rdquo;
                action so visitors can flag outdated details directly to our Ops queue.
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                We also run automated link-health checks across official notice URLs and archive
                closed cycles promptly so stale listings never appear as open.
              </p>
            </div>

            <div id="about" className="flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                What AvsarPath Does Not Do
              </h2>
              <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant">
                <li>Does not accept job applications or exam registrations.</li>
                <li>Does not look up exam results by roll number or date of birth.</li>
                <li>Does not republish full government PDFs or copy official notice text.</li>
                <li>Does not require visitor accounts, logins, or personal data in Phase 1.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

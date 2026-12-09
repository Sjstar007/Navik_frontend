import type { Metadata } from 'next';
import Link from 'next/link';
export const metadata: Metadata = {
  title: '404 — Page Not Found',
  description: 'The requested page could not be found on AvsarPath.',
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return (
    <section className="w-full border-b border-light-outline-variant">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-page-margin py-section">
        <div className="max-w-2xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-stitch-mono text-mono-sm text-light-on-surface-variant">
              ERROR 404 · PAGE NOT FOUND
            </span>
            <h1
              className="font-headline text-headline-lg-mobile md:text-display-lg text-light-on-surface text-balance"
              id="main-heading"
            >
              We could not find that page on AvsarPath.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              The link may be outdated or the cycle slug may have moved. Search across verified
              opportunities or jump to a directory below.
            </p>
          </div>

          <form
            action="/opportunities"
            role="search"
            className="flex items-center w-full bg-light-surface-container-low border border-light-outline-variant rounded-stitch-md p-1.5 transition-colors duration-state-change ease-state-change focus-within:border-light-primary"
          >
            <span
              className="material-symbols-outlined text-[20px] text-light-on-surface-variant pl-3 pr-2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              aria-label="Search verified opportunities"
              placeholder="Search SSC CGL, UPSC, IBPS, RRB, or state PSC..."
              className="w-full bg-transparent border-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0 focus:outline-none py-2 px-2"
              name="q"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center px-gutter-md py-2 rounded-stitch bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-ink shrink-0"
            >
              <span>Search</span>
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <Link
              href="/"
              className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-stitch bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:border-light-on-surface"
            >
              Return Home
            </Link>
            <Link
              href="/opportunities"
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              Browse Opportunities →
            </Link>
            <Link
              href="/authorities"
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              View Authorities (180) →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

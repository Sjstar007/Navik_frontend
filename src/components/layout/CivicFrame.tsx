import Image from 'next/image';
import Link from 'next/link';
import { MobileNav, type NavLinkItem } from './MobileNav';

const mobileLinks: NavLinkItem[] = [
  { href: '/', label: 'Opportunities' },
  { href: '/authorities', label: 'Authorities' },
  { href: '/exams', label: 'Exam Hubs' },
  { href: '/past-papers', label: 'Past Papers' },
];

export function CivicHeader({ opportunitiesActive }: { opportunitiesActive: boolean }) {
  return (
    <header className="sticky top-0 z-30 bg-cream border-b border-light-outline-variant">
      <div className="civic-container h-16 flex items-center justify-between gap-gutter-sm lg:gap-gutter-md">
        <Link href="/" className="inline-flex items-center gap-gutter-sm shrink-0">
          <Image
            src="/assets/avsarpath.png"
            alt="AvsarPath"
            width={116}
            height={45}
            className="h-9 w-auto shrink-0 object-contain"
          />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-gutter-lg whitespace-nowrap"
        >
          <Link
            href="/"
            aria-current={opportunitiesActive ? 'page' : undefined}
            className="font-label text-label-lg text-light-on-surface hover:text-light-primary aria-[current=page]:underline aria-[current=page]:decoration-orange aria-[current=page]:underline-offset-8"
          >
            Opportunities
          </Link>
          <Link
            href="/authorities"
            className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            Authorities
          </Link>
          <Link
            href="/exams"
            className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            Exam Hubs
          </Link>
          <Link
            href="/past-papers"
            className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            Past Papers
          </Link>
          <Link
            href="/how-we-verify"
            className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            How We Verify
          </Link>
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span className="hidden sm:inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-light-surface-container border border-light-outline-variant font-stitch-mono text-mono-sm text-light-on-surface-variant">
            <span className="material-symbols-outlined text-[14px] text-orange" aria-hidden="true">
              verified
            </span>
            Official sources only
          </span>
          <MobileNav links={mobileLinks} appName="AvsarPath" />
        </div>
      </div>
    </header>
  );
}
export function CivicFooter() {
  return (
    <footer className="bg-cream">
      <div className="civic-container py-section">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter-xl pb-gutter-xl border-b border-light-outline-variant">
          <div className="md:col-span-2 flex flex-col gap-gutter-sm">
            <div className="inline-flex items-center gap-gutter-xs">
              <Image
                src="/assets/avsarpath.png"
                alt="AvsarPath"
                width={116}
                height={45}
                className="h-9 w-auto shrink-0 object-contain"
              />
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              India&apos;s independent discovery and verification layer for government
              opportunities.
            </p>
            <p className="font-stitch-mono text-mono-sm text-light-on-surface-variant">
              avsarpath.com · @avsarpath_updates
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-sm text-light-on-surface uppercase">Explore</h3>
            <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant">
              <li>
                <Link href="/opportunities" className="hover:text-light-on-surface">
                  All Opportunities
                </Link>
              </li>
              <li>
                <Link href="/authorities" className="hover:text-light-on-surface">
                  Authorities
                </Link>
              </li>
              <li>
                <Link href="/exams" className="hover:text-light-on-surface">
                  Exam Hubs
                </Link>
              </li>
              <li>
                <Link href="/past-papers" className="hover:text-light-on-surface">
                  Previous-Year Papers
                </Link>
              </li>
              <li>
                <Link href="/guides" className="hover:text-light-on-surface">
                  How-To Guides
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-sm text-light-on-surface uppercase">
              Trust &amp; Policies
            </h3>
            <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant">
              <li>
                <Link href="/how-we-verify" className="hover:text-light-on-surface">
                  How We Verify
                </Link>
              </li>
              <li>
                <Link href="/correction-policy" className="hover:text-light-on-surface">
                  Correction Policy
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-light-on-surface">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/about">About</Link> · <Link href="/contact">Contact</Link>
              </li>
              <li>
                <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          id="disclaimer"
          className="pt-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
        >
          <p className="font-body text-body-md text-light-on-surface-variant max-w-3xl">
            <strong className="font-label text-light-on-surface">
              Independent Platform Notice:
            </strong>{' '}
            AvsarPath is NOT a government website. It does not conduct exams, does not accept
            applications, and does not look up results by roll number or date of birth. Always
            verify and apply on the official government portal linked on each page.
          </p>
          <span className="font-stitch-mono text-mono-sm text-light-on-surface-variant shrink-0">
            Phase 1 · Public Directory
          </span>
        </div>
      </div>
    </footer>
  );
}
export function CivicHero({
  published,
  authorities,
}: {
  published: number | null;
  authorities: number;
}) {
  return (
    <section className="border-b border-light-outline-variant">
      <div className="civic-container py-gutter-xl md:py-section">
        <div className="max-w-3xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <h1
              className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance"
              id="main-heading"
            >
              Verified government opportunities, traced to the official source.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              Browse government jobs, exams, results, admit cards, scholarships, and schemes across
              India. Check real dates, fees, and eligibility—then apply only on the official portal.
            </p>
          </div>

          <form
            id="hero-search-form"
            role="search"
            className="flex items-center w-full bg-light-surface-container-low border border-light-outline-variant rounded-stitch-md p-1.5 transition-colors duration-state-change ease-state-change focus-within:border-light-primary"
            action="/search"
          >
            <span
              className="material-symbols-outlined text-[20px] text-light-on-surface-variant pl-3 pr-2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="hero-search-input"
              type="search"
              aria-label="Search opportunities by exam, authority, or state"
              placeholder="Search SSC CGL, RRB NTPC, UPSC, Rajasthan CET, or IBPS..."
              className="w-full bg-transparent border-0 font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0 focus:outline-none py-2.5 px-2"
              name="q"
            />
            <button
              type="submit"
              aria-label="Search opportunities"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-stitch bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-dark-ink shrink-0"
            >
              <span>Search</span>
            </button>
          </form>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Published opportunities
              </dt>
              <dd className="font-stitch-mono text-title-lg text-light-on-surface tabular-nums">
                {published ?? '—'}
              </dd>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Official past papers
              </dt>
              <dd className="font-stitch-mono text-title-lg text-light-on-surface tabular-nums">
                <Link href="/past-papers" className="text-label-lg hover:underline">
                  Official links
                </Link>
              </dd>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Tracked authorities
              </dt>
              <dd className="font-stitch-mono text-title-lg text-light-on-surface tabular-nums">
                {authorities}
              </dd>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Source policy
              </dt>
              <dd className="inline-flex items-center gap-1 font-label text-label-lg text-light-on-surface">
                <span
                  className="material-symbols-outlined text-[16px] text-orange"
                  aria-hidden="true"
                >
                  verified
                </span>
                Link-only
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
export function CivicTrust() {
  return (
    <section
      id="how-we-verify"
      className="bg-light-surface-container border-b border-light-outline-variant"
    >
      <div className="civic-container py-section">
        <div className="max-w-2xl mb-gutter-xl">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface mb-gutter-sm">
            How AvsarPath Verifies Every Listing
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Built for clarity before you click. Every opportunity is checked against its official
            government notice before it goes live.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <div className="inline-flex items-center gap-gutter-xs text-light-on-surface">
              <span
                className="material-symbols-outlined text-[20px] text-orange"
                aria-hidden="true"
              >
                verified
              </span>
              <h3 className="font-title text-title-md">Official sources only</h3>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Every date, fee exemption, vacancy count, and eligibility rule traces directly to a
              government domain or official notification PDF.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="inline-flex items-center gap-gutter-xs text-light-on-surface">
              <span
                className="material-symbols-outlined text-[20px] text-orange"
                aria-hidden="true"
              >
                link
              </span>
              <h3 className="font-title text-title-md">Link-only, never republish</h3>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              We write concise original fact sheets and send you straight to the official apply
              portal and notice PDF—never re-hosted files or Telegram mirrors.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="inline-flex items-center gap-gutter-xs text-light-on-surface">
              <span
                className="material-symbols-outlined text-[20px] text-orange"
                aria-hidden="true"
              >
                fact_check
              </span>
              <h3 className="font-title text-title-md">Honest status labels</h3>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Each page states whether facts are Verified, Partially Verified, or Tentative. Closed
              cycles never appear as open.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

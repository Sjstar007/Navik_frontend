import Link from 'next/link';
import { CheckCircle2, ExternalLink, FileCheck2, ShieldAlert } from 'lucide-react';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import { CategoryTile } from '@/components/opportunities/CategoryTile';
import { OpportunityCard } from '@/components/opportunities/OpportunityCard';
import { GlobalSearch } from '@/components/search/GlobalSearch';
import {
  AUTHORITIES_CATALOG,
  CATEGORY_HUBS,
  EXTRA_STATE_HUBS,
  PRIMARY_JOB_HUBS,
} from '@/lib/catalog-config';
import { formatIstDate } from '@/lib/formatters';
import {
  fetchAuthorities,
  fetchOpportunities,
  fetchUpcomingEvents,
} from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [latestResult, deadlineResult, upcomingEvents, authorities] = await Promise.all([
    fetchOpportunities({ sort: 'updated', pageSize: 6 }),
    fetchOpportunities({ sort: 'deadline', status: 'APPLICATION_OPEN', pageSize: 6 }),
    fetchUpcomingEvents(5),
    fetchAuthorities(),
  ]);

  const topAuthorities = authorities.length > 0 ? authorities.slice(0, 8) : AUTHORITIES_CATALOG;

  // Show upcoming deadlines ONLY when date is confirmed (verified and not tentative)
  const verifiedDeadlines = deadlineResult.items.filter(
    (item) => !item.isTentative && Boolean(item.applicationCloseAt),
  );

  const secondaryCategories = [
    CATEGORY_HUBS.exams!,
    CATEGORY_HUBS['admit-cards']!,
    CATEGORY_HUBS['answer-keys']!,
    CATEGORY_HUBS.results!,
    CATEGORY_HUBS.scholarships!,
    CATEGORY_HUBS.schemes!,
  ];

  return (
    <div className="space-y-10">
      {/* Hero & Search above the fold */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">
          Independent Public-Opportunity Discovery
        </p>
        <h1
          id="main-heading"
          tabIndex={-1}
          className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl"
        >
          Find verified public opportunities. Apply only on official portals.
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-700">
          Navik summarizes Indian government recruitment notices, exams, admit cards, answer keys,
          results, scholarships, and schemes with traceable official links and clear verification
          timestamps.
        </p>

        <div className="mt-6">
          <GlobalSearch showSuggestions inputId="home-search-input" />
        </div>
      </section>

      {latestResult.isSampleData ? <SamplePreviewBanner /> : null}

      {/* Main Category Shortcuts */}
      <section aria-labelledby="categories-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="categories-heading" className="text-xl font-bold text-slate-900">
            Browse Pilot Job Hubs
          </h2>
          <Link href="/jobs" className="text-sm font-semibold text-blue-800 hover:underline">
            All recruitment jobs &rarr;
          </Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PRIMARY_JOB_HUBS.map((hub) => (
            <CategoryTile
              key={hub.slug}
              href={hub.href}
              title={hub.title}
              description={hub.description}
              tag="Pilot Hub"
            />
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-700">More State Hubs:</span>
          {EXTRA_STATE_HUBS.map((hub) => (
            <Link
              key={hub.slug}
              href={hub.href}
              className="inline-flex min-h-8 items-center rounded-lg border border-slate-200 bg-white px-3 font-medium text-slate-800 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900"
            >
              {hub.shortTitle}
            </Link>
          ))}
        </div>

        <h3 className="mt-8 text-base font-bold text-slate-900">
          Exams, Stage Updates &amp; Student Programmes
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {secondaryCategories.map((hub) => (
            <CategoryTile
              key={hub.slug}
              href={hub.href}
              title={hub.title}
              description={hub.description}
            />
          ))}
        </div>
      </section>

      {/* Latest Verified Updates & Upcoming Verified Deadlines */}
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <section aria-labelledby="latest-updates-heading">
          <div className="flex items-baseline justify-between gap-2">
            <h2 id="latest-updates-heading" className="text-xl font-bold text-slate-900">
              Latest Verified Updates
            </h2>
            <Link href="/updates" className="text-sm font-semibold text-blue-800 hover:underline">
              View all updates &rarr;
            </Link>
          </div>

          {latestResult.items.length > 0 ? (
            <ul className="mt-4 space-y-4">
              {latestResult.items.map((item) => (
                <li key={item.id}>
                  <OpportunityCard opportunity={item} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              No published updates are currently loaded. Connect the backend API or enable local
              preview mode.
            </div>
          )}
        </section>

        <aside aria-labelledby="deadlines-heading" className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 id="deadlines-heading" className="text-lg font-bold text-slate-900">
              Upcoming Confirmed Deadlines
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Shown only when closing dates are confirmed against the official notice (IST).
            </p>

            {verifiedDeadlines.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {verifiedDeadlines.map((item) => (
                  <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <Link
                      href={`/opportunities/${item.slug}`}
                      className="text-sm font-semibold text-slate-900 hover:text-blue-800 hover:underline"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-xs text-slate-600">
                      {item.authorityName} &middot; Closes:{' '}
                      <strong className="text-slate-900">
                        {formatIstDate(item.applicationCloseAt)}
                      </strong>
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-600">
                No confirmed upcoming closing deadlines are currently active.
              </p>
            )}
          </div>

          {upcomingEvents.length > 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-bold text-slate-900">Upcoming Verified Events</h2>
              <p className="mt-1 text-xs text-slate-600">
                Confirmed exam dates and milestones from verified notices (IST).
              </p>
              <ul className="mt-4 divide-y divide-slate-100">
                {upcomingEvents.map((evt) => (
                  <li key={evt.id} className="py-3 first:pt-0 last:pb-0">
                    <Link
                      href={`/opportunities/${evt.opportunitySlug}`}
                      className="text-sm font-semibold text-slate-900 hover:text-blue-800 hover:underline"
                    >
                      {evt.title}
                    </Link>
                    <p className="mt-1 text-xs text-slate-600">
                      {evt.authorityName} &middot;{' '}
                      <strong className="text-slate-900">{formatIstDate(evt.eventAt)}</strong>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Editorial Authorities Selection */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">Key Official Authorities</h2>
              <Link
                href="/authorities"
                className="text-xs font-semibold text-blue-800 hover:underline"
              >
                All ({authorities.length}) &rarr;
              </Link>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Official Indian recruitment, exam &amp; scholarship portals.
            </p>
            <ul className="mt-3 space-y-2">
              {topAuthorities.map((auth) => (
                <li
                  key={auth.slug}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm"
                >
                  <Link
                    href={`/authorities/${auth.slug}`}
                    className="font-semibold text-slate-900 hover:text-blue-800 hover:underline"
                  >
                    {auth.shortName}
                  </Link>
                  <a
                    href={auth.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-teal-800 hover:underline"
                  >
                    <span>{auth.officialDomain}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    <span className="visually-hidden">(opens external official site)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* How Verification Works */}
      <section
        aria-labelledby="how-verify-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="how-verify-heading" className="text-xl font-bold text-slate-900">
            How Navik Verifies Information
          </h2>
          <Link
            href="/how-we-verify"
            className="text-sm font-semibold text-blue-800 hover:underline"
          >
            Read full verification policy &rarr;
          </Link>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <FileCheck2 className="h-5 w-5 text-teal-800" aria-hidden="true" />
            <h3 className="mt-2.5 text-sm font-bold text-slate-900">Official Source Provenance</h3>
            <p className="mt-1 text-xs text-slate-700">
              Every notice links directly to the conducting authority portal and records notice
              numbers and publication dates.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <CheckCircle2 className="h-5 w-5 text-teal-800" aria-hidden="true" />
            <h3 className="mt-2.5 text-sm font-bold text-slate-900">
              Machine Check vs. Human Review
            </h3>
            <p className="mt-1 text-xs text-slate-700">
              We display when a source was checked separately from when an editor verified key dates
              and eligibility.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <ShieldAlert className="h-5 w-5 text-amber-700" aria-hidden="true" />
            <h3 className="mt-2.5 text-sm font-bold text-slate-900">
              Tentative vs. Confirmed Dates
            </h3>
            <p className="mt-1 text-xs text-slate-700">
              Missing or unconfirmed facts are never guessed or shown as zero—they are marked
              &ldquo;Not stated in the source&rdquo; or Tentative.
            </p>
          </div>
        </div>
      </section>

      <DisclaimerNotice />
    </div>
  );
}

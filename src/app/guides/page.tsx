import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { PREPARATION_GUIDES } from '@/lib/catalog-config';

export const metadata: Metadata = {
  title: 'Preparation & Verification Guides',
  description:
    'Plain-English roadmaps and checklists for reading official notifications, tracking exam stages, and avoiding unofficial misinformation.',
  alternates: { canonical: '/guides' },
  openGraph: {
    url: '/guides',
    title: 'Preparation & Verification Guides - AvsarPath',
    description:
      'Plain-English roadmaps and checklists for reading official notifications, tracking exam stages, and avoiding unofficial misinformation.',
  },
};

export default function GuidesIndexPage() {
  return (
    <div className="space-y-6">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Guides', href: '/guides' },
          ]}
        />
        <h1
          id="main-heading"
          tabIndex={-1}
          className="font-headline text-headline-lg-mobile md:text-display-lg"
        >
          Preparation &amp; Verification Guides
        </h1>
        <p className="mt-2 max-w-2xl text-base text-slate-700">
          Practical guides to help candidates verify official notices, understand exam stages, and
          complete applications safely on official portals.
        </p>
      </div>

      <ul className="grid gap-4 md:grid-cols-2">
        {PREPARATION_GUIDES.map((guide) => (
          <li
            key={guide.slug}
            className="rounded-stitch-md border border-light-outline-variant bg-white p-5"
          >
            <span className="rounded bg-raised px-2 py-0.5 text-xs font-semibold text-ink-secondary">
              {guide.category}
            </span>
            <h2 className="mt-3 text-lg font-bold text-ink">
              <Link
                href={`/guides/${guide.slug}`}
                className="hover:text-ember-text hover:underline"
              >
                {guide.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">{guide.summary}</p>
            <Link
              href={`/guides/${guide.slug}`}
              className="mt-4 inline-block text-sm font-semibold text-ember-text hover:underline"
            >
              Read guide &rarr;
            </Link>
          </li>
        ))}
      </ul>

      <DisclaimerNotice />
    </div>
  );
}

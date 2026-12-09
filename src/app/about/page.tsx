import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { publicEnv } from '@/lib/env';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about AvsarPath (AvsarPath.com) — an independent Indian Sarkari job and government exam discovery platform built for verified official notices.',
  alternates: { canonical: '/about' },
  openGraph: {
    url: '/about',
    title: 'About Us - AvsarPath',
    description:
      'Learn about AvsarPath (AvsarPath.com) — an independent Indian Sarkari job and government exam discovery platform built for verified official notices.',
  },
};

export default function AboutPage() {
  const appName = publicEnv.NEXT_PUBLIC_APP_NAME;

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'About', href: '/about' },
        ]}
      />

      <div className="rounded-stitch-md border border-light-outline-variant bg-white p-6 sm:p-8 space-y-4">
        <h1
          id="main-heading"
          tabIndex={-1}
          className="font-headline text-headline-lg-mobile md:text-display-lg"
        >
          About {appName}
        </h1>
        <p className="text-base text-slate-700">
          {appName} is an independent Indian public-opportunity discovery and information platform.
          Our mission is to help students, job seekers, and citizens find government recruitment
          notices, competitive exams, admit cards, answer keys, results, scholarships, admissions,
          courses, and public schemes clearly—and reach the authentic official portal.
        </p>

        <h2 className="pt-2 text-title-lg">What {appName} Does Not Do</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
          <li>We are not a government portal, commission, or recruitment board.</li>
          <li>We do not submit job or exam applications on behalf of candidates.</li>
          <li>
            We do not collect roll numbers, registration passwords, date of birth, or ID docs.
          </li>
          <li>We do not publish unofficial result or cut-off predictions.</li>
        </ul>

        <div className="pt-3">
          <Link
            href="/how-we-verify"
            className="text-sm font-semibold text-ember-text hover:underline"
          >
            Read how we verify notices &rarr;
          </Link>
        </div>
      </div>

      <DisclaimerNotice />
    </article>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { fetchAuthorities } from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Official Authorities & Boards',
  description:
    'Directory of conducting commissions, recruitment boards, and official student portals indexed on Navik.',
  alternates: { canonical: '/authorities' },
};

export default async function AuthoritiesIndexPage() {
  const authorities = await fetchAuthorities();

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Authorities', href: '/authorities' },
          ]}
        />
        <h1
          id="main-heading"
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          Official Authorities &amp; Portals
        </h1>
        <p className="mt-2 max-w-2xl text-base text-slate-700">
          Navik indexes public opportunities by official conducting authority so you can verify
          notices directly on each publisher&apos;s domain.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {authorities.map((auth) => (
          <li
            key={auth.slug}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
          >
            <div>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                {auth.region}
              </span>
              <h2 className="mt-2.5 text-lg font-bold text-slate-900">
                <Link
                  href={`/authorities/${auth.slug}`}
                  className="hover:text-blue-800 hover:underline"
                >
                  {auth.name} ({auth.shortName})
                </Link>
              </h2>
              <p className="mt-1 text-xs font-medium text-slate-600">{auth.authorityType}</p>
              <p className="mt-2 text-sm text-slate-700">{auth.description}</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
              <Link
                href={`/authorities/${auth.slug}`}
                className="font-semibold text-blue-800 hover:underline"
              >
                View updates &rarr;
              </Link>
              <a
                href={auth.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline"
              >
                <span>{auth.officialDomain}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </li>
        ))}
      </ul>

      <DisclaimerNotice />
    </div>
  );
}

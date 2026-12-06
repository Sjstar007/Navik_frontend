import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { Pagination } from '@/components/common/Pagination';
import { fetchAuthorities } from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Official Authorities & Boards',
  description:
    'Directory of conducting commissions, recruitment boards, and official student portals indexed on Navik.',
  alternates: { canonical: '/authorities' },
};

const AUTHORITIES_PAGE_SIZE = 24;

export default async function AuthoritiesIndexPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string | string[] }>;
}) {
  const sp = (await searchParams) ?? {};
  const rawPage = Number(Array.isArray(sp.page) ? sp.page[0] : (sp.page ?? 1));
  const authorities = await fetchAuthorities();
  const totalPages = Math.max(1, Math.ceil(authorities.length / AUTHORITIES_PAGE_SIZE));
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const pagedAuthorities = authorities.slice(
    (page - 1) * AUTHORITIES_PAGE_SIZE,
    page * AUTHORITIES_PAGE_SIZE,
  );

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
        {pagedAuthorities.map((auth) => (
          <li
            key={auth.slug}
            className="flex flex-col justify-between rounded-xl border border-hairline bg-card p-5"
          >
            <div>
              <span className="rounded bg-raised px-2 py-0.5 text-xs font-semibold text-ink-secondary">
                {auth.region}
              </span>
              <h2 className="mt-2.5 text-lg font-bold text-ink">
                <Link
                  href={`/authorities/${auth.slug}`}
                  className="hover:text-ember-text hover:underline"
                >
                  {auth.name} ({auth.shortName})
                </Link>
              </h2>
              <p className="mt-1 text-xs font-medium text-ink-muted">{auth.authorityType}</p>
              <p className="mt-2 text-sm text-ink-secondary">{auth.description}</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 text-xs">
              <Link
                href={`/authorities/${auth.slug}`}
                className="font-semibold text-ember-text hover:underline"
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

      <Pagination basePath="/authorities" searchParams={{}} page={page} totalPages={totalPages} />

      <DisclaimerNotice />
    </div>
  );
}

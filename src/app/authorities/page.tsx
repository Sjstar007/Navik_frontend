import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { AuthoritiesDirectoryClient } from '@/components/opportunities/AuthoritiesDirectoryClient';
import { fetchAuthorities } from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Official Authorities & Boards',
  description:
    'Directory of conducting commissions, recruitment boards, and official student portals indexed on AvsarPath.',
  alternates: { canonical: '/authorities' },
  openGraph: {
    url: '/authorities',
    title: 'Official Authorities & Boards - AvsarPath',
    description:
      'Directory of conducting commissions, recruitment boards, and official student portals indexed on AvsarPath.',
  },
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
          AvsarPath indexes public opportunities by official conducting authority so you can verify
          notices directly on each publisher&apos;s domain.
        </p>
      </div>

      <AuthoritiesDirectoryClient authorities={authorities} />

      <DisclaimerNotice />
    </div>
  );
}

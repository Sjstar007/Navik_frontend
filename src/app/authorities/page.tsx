import type { Metadata } from 'next';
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

  return <AuthoritiesDirectoryClient authorities={authorities} />;
}

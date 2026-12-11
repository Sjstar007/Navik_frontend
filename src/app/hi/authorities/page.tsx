import type { Metadata } from 'next';
import { AuthoritiesDirectoryClient } from '@/components/opportunities/AuthoritiesDirectoryClient';
import { fetchAuthorities } from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'आधिकारिक संस्थाओं की निर्देशिका',
  alternates: { canonical: '/hi/authorities' },
};

export default async function HindiAuthorities() {
  return <AuthoritiesDirectoryClient authorities={await fetchAuthorities()} locale="hi" />;
}

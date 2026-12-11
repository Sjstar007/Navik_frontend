import type { Metadata } from 'next';
import AuthorityDetail, { authorityLabel } from '@/components/civic/AuthorityDetail';
import { formatAuthorityDisplayName } from '@/lib/formatters';
import { fetchAuthorityBySlug } from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const authority = await fetchAuthorityBySlug(slug);
  if (!authority) return { title: 'Authority Not Found' };

  const displayName = formatAuthorityDisplayName({
    ...authority,
    shortName: authorityLabel(authority),
  });

  return {
    title: displayName,
    description: authority.description,
    alternates: { canonical: `/authorities/${authority.slug}` },
    openGraph: {
      url: `/authorities/${authority.slug}`,
      title: `${displayName} - AvsarPath`,
      description: authority.description,
    },
  };
}

export default function AuthorityPage(props: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[]; status?: string }>;
}) {
  return <AuthorityDetail {...props} />;
}

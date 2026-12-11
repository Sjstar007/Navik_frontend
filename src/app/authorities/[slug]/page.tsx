import type { Metadata } from 'next';
import AuthorityDetail, { authorityLabel } from '@/components/civic/AuthorityDetail';
import { formatAuthorityDisplayName } from '@/lib/formatters';
import { fetchAuthorityBySlug } from '@/lib/opportunities-service';

export const revalidate = 3600;

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[]; status?: string }>;
}): Promise<Metadata> {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const authority = await fetchAuthorityBySlug(slug);
  if (!authority) return { title: 'Authority Not Found' };

  const displayName = formatAuthorityDisplayName({
    ...authority,
    shortName: authorityLabel(authority),
  });
  const rawPage = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const hasFilter = Boolean(sp.status || (rawPage && rawPage !== '1'));
  const isThinAuthority = (authority.publishedCount ?? 0) <= 1;
  const description =
    authority.description.trim().length >= 90
      ? authority.description
      : `${displayName} recruitment notices, exam dates, admit cards, and results for ${authority.region} traced directly to ${authority.officialDomain}.`;

  return {
    title: displayName,
    description,
    alternates: { canonical: `/authorities/${authority.slug}` },
    robots: hasFilter || isThinAuthority ? { index: false, follow: true } : undefined,
    openGraph: {
      url: `/authorities/${authority.slug}`,
      title: `${displayName} - AvsarPath`,
      description,
    },
  };
}

export default function AuthorityPage(props: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[]; status?: string }>;
}) {
  return <AuthorityDetail {...props} />;
}

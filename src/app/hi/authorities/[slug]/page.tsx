import type { Metadata } from 'next';
import AuthorityDetail from '@/components/civic/AuthorityDetail';
import { fetchAuthorityBySlug, fetchHindiAuthorityTranslation } from '@/lib/opportunities-service';

export const revalidate = 3600;

type AuthorityPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[]; status?: string }>;
};

export async function generateMetadata({
  params,
  searchParams,
}: AuthorityPageProps): Promise<Metadata> {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const [authority, translation] = await Promise.all([
    fetchAuthorityBySlug(slug),
    fetchHindiAuthorityTranslation(slug),
  ]);
  if (!authority) return { title: 'संस्था नहीं मिली' };

  const rawPage = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const hasFilter = Boolean(sp.status || (rawPage && rawPage !== '1'));
  const isThinAuthority = (authority.publishedCount ?? 0) <= 1;

  return {
    title: translation?.name ?? authority.name,
    description: translation?.description ?? authority.description,
    alternates: { canonical: `/hi/authorities/${authority.slug}` },
    // !translation: English fallback would duplicate the English authority page.
    robots:
      hasFilter || isThinAuthority || !translation ? { index: false, follow: true } : undefined,
  };
}

export default function HindiAuthorityPage(props: AuthorityPageProps) {
  return <AuthorityDetail {...props} locale="hi" />;
}

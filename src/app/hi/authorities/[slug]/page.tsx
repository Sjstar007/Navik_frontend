import type { Metadata } from 'next';
import AuthorityDetail from '@/components/civic/AuthorityDetail';
import { fetchAuthorityBySlug, fetchHindiAuthorityTranslation } from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

type AuthorityPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[]; status?: string }>;
};

export async function generateMetadata({ params }: AuthorityPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [authority, translation] = await Promise.all([
    fetchAuthorityBySlug(slug),
    fetchHindiAuthorityTranslation(slug),
  ]);
  return authority
    ? {
        title: translation?.name ?? authority.name,
        description: translation?.description ?? authority.description,
        alternates: { canonical: `/hi/authorities/${authority.slug}` },
      }
    : { title: 'संस्था नहीं मिली' };
}

export default function HindiAuthorityPage(props: AuthorityPageProps) {
  return <AuthorityDetail {...props} locale="hi" />;
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OfficialSourceLink } from '@/components/common/OfficialLinks';
import { formatIstDate } from '@/lib/formatters';
import {
  fetchHindiOpportunityTranslations,
  fetchOpportunityBySlug,
} from '@/lib/opportunities-service';
import {
  buildMetaDescription,
  getPublicOpportunitySummary,
  getPublicOpportunityTitle,
} from '@/lib/seo';
import type { Metadata } from 'next';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [{ item }, translations] = await Promise.all([
    fetchOpportunityBySlug(slug),
    fetchHindiOpportunityTranslations([slug]),
  ]);
  if (!item) return { title: 'अवसर नहीं मिला' };
  const translation = translations.get(slug);
  const title = translation?.title ?? getPublicOpportunityTitle(item);
  const description =
    translation?.summary ??
    buildMetaDescription(getPublicOpportunitySummary(item), {
      title,
      authorityName: item.authorityName,
      region: item.region,
      vacancySummary: item.vacancySummary,
      applicationCloseAt: item.applicationCloseAt,
      lifecycleStatus: item.lifecycleStatus,
    });

  return {
    title,
    description,
    // Untranslated pages fall back to English title/summary; keep them out of
    // the index so they don't duplicate the English page.
    robots: translation ? undefined : { index: false, follow: true },
    alternates: { canonical: `/hi/opportunities/${slug}` },
    openGraph: {
      url: `/hi/opportunities/${slug}`,
      title,
      description,
      images: ['/opengraph-image'],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/opengraph-image'],
    },
  };
}

export default async function HindiOpportunityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ item }, translations] = await Promise.all([
    fetchOpportunityBySlug(slug),
    fetchHindiOpportunityTranslations([slug]),
  ]);
  if (!item) notFound();

  const translation = translations.get(slug);
  const start = formatIstDate(item.applicationOpenAt);
  const end = formatIstDate(item.applicationCloseAt);
  const fields = [
    { label: 'योग्यता', original: item.qualification, translated: translation?.qualification },
    { label: 'पात्रता', original: item.eligibilitySummary, translated: translation?.eligibility },
    { label: 'शुल्क', original: item.feeSummary },
    { label: 'रिक्तियाँ', original: item.vacancySummary },
    { label: 'आयु सीमा', original: item.ageSummary },
  ];

  return (
    <section className="civic-container space-y-6 py-gutter-xl">
      <Link href="/hi/opportunities" className="text-light-primary underline">
        सभी अवसर
      </Link>
      <div className="space-y-3">
        <h1
          id="main-heading"
          lang={translation ? 'hi' : 'en'}
          className="font-headline text-headline-lg-mobile md:text-display-lg"
        >
          {translation?.title ?? item.title}
        </h1>
        <p lang="en">{item.authorityName}</p>
        {!translation && <p>विवरण अंग्रेज़ी में उपलब्ध है।</p>}
        <p lang={translation ? 'hi' : 'en'} className="whitespace-pre-wrap">
          {translation?.summary ?? item.summary}
        </p>
      </div>
      <dl className="civic-card grid gap-4 sm:grid-cols-2">
        {item.noticeNumber && (
          <div>
            <dt>सूचना संख्या</dt>
            <dd>{item.noticeNumber}</dd>
          </div>
        )}
        {start && (
          <div>
            <dt>आवेदन शुरू</dt>
            <dd>{start}</dd>
          </div>
        )}
        {end && (
          <div>
            <dt>आवेदन की अंतिम तिथि</dt>
            <dd>{end}</dd>
          </div>
        )}
        {fields.map(
          ({ label, original, translated }) =>
            (translated || original) && (
              <div key={label}>
                <dt>{label}</dt>
                <dd lang={translated ? 'hi' : 'en'}>{translated || original}</dd>
              </div>
            ),
        )}
      </dl>
      <div className="flex flex-wrap gap-3">
        <OfficialSourceLink url={item.officialSourceUrl} label="आधिकारिक सूचना खोलें" />
        {item.officialActionUrl && item.officialActionUrl !== item.officialSourceUrl && (
          <OfficialSourceLink url={item.officialActionUrl} label="आधिकारिक आवेदन लिंक" />
        )}
        <Link href={`/opportunities/${item.slug}`} lang="en" className="civic-button-secondary">
          Full English fact sheet
        </Link>
      </div>
    </section>
  );
}

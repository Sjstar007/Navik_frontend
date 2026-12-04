import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { OfficialSourceLink } from '@/components/common/OfficialLinks';
import { PREPARATION_GUIDES } from '@/lib/catalog-config';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = PREPARATION_GUIDES.find((g) => g.slug === slug);
  if (!guide) return { title: 'Guide Not Found' };

  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuideDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = PREPARATION_GUIDES.find((g) => g.slug === slug);
  if (!guide) notFound();

  return (
    <article className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Guides', href: '/guides' },
          { label: guide.title, href: `/guides/${guide.slug}` },
        ]}
      />

      <header className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <span className="rounded bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
          {guide.category}
        </span>
        <h1
          id="main-heading"
          tabIndex={-1}
          className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          {guide.title}
        </h1>
        <p className="mt-2 max-w-3xl text-base text-slate-700">{guide.summary}</p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-lg font-bold text-slate-900">Key Checklist Steps</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-base text-slate-800">
          {guide.steps.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ol>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <OfficialSourceLink
            url={guide.officialReferenceUrl}
            label={guide.officialReferenceLabel}
          />
        </div>
      </section>

      <DisclaimerNotice />
    </article>
  );
}

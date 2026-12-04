import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import { OpportunityList } from '@/components/opportunities/OpportunityList';
import { fetchOpportunities } from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

const EXAM_HUBS: Record<string, { title: string; query: string; description: string }> = {
  'ssc-cgl': {
    title: 'SSC Combined Graduate Level (CGL) Hub',
    query: 'SSC CGL',
    description:
      'Notifications, admit cards, answer keys, and official result updates related to SSC CGL.',
  },
  'ibps-po': {
    title: 'IBPS Probationary Officers (CRP PO/MT) Hub',
    query: 'IBPS PO',
    description:
      'Recruitment notifications, call letters, and exam-stage announcements for IBPS PO.',
  },
  'rrb-ntpc': {
    title: 'RRB NTPC Examination Hub',
    query: 'RRB NTPC',
    description:
      'Railway Recruitment Board NTPC notices, city slips, admit cards, and result updates.',
  },
  'rpsc-ras': {
    title: 'RPSC State & Subordinate Services (RAS) Hub',
    query: 'RAS',
    description:
      'Rajasthan Public Service Commission RAS examination schedules and official updates.',
  },
  'hssc-cet': {
    title: 'Haryana Common Eligibility Test (CET) Hub',
    query: 'HSSC CET',
    description: 'Haryana Staff Selection Commission CET notices and result updates.',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const exam = EXAM_HUBS[slug];
  if (!exam) return { title: 'Exam Not Found' };

  return {
    title: exam.title,
    description: exam.description,
    alternates: { canonical: `/exams/${slug}` },
  };
}

export default async function ExamDetailHubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const exam = EXAM_HUBS[slug];
  if (!exam) notFound();

  const result = await fetchOpportunities({ q: exam.query, pageSize: 12 });

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Exams', href: '/exams' },
            { label: exam.title, href: `/exams/${slug}` },
          ]}
        />
        <h1
          id="main-heading"
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          {exam.title}
        </h1>
        <p className="mt-2 max-w-2xl text-base text-slate-700">{exam.description}</p>
      </div>

      {result.isSampleData ? <SamplePreviewBanner /> : null}

      <OpportunityList items={result.items} apiError={result.apiError} resetHref="/exams" />

      <DisclaimerNotice />
    </div>
  );
}

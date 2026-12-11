import { describe, expect, it, vi } from 'vitest';
import { buildJobPostingJsonLd } from '@/lib/job-posting';
import {
  buildMetaDescription,
  buildOpportunityMetaTitle,
  getPublicOpportunitySummary,
  getPublicOpportunityTitle,
  PUBLIC_WORKFLOW_TEXT,
} from '@/lib/seo';
import { SAMPLE_OPPORTUNITIES } from '@/lib/sample-data';

vi.mock('@/lib/opportunities-service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/opportunities-service')>();
  return {
    ...actual,
    fetchAuthorityBySlug: vi.fn().mockImplementation(async (slug: string) => ({
      slug,
      name: 'Sample Authority',
      shortName: 'SA',
      authorityType: 'Official Authority',
      officialDomain: 'example.gov.in',
      officialUrl: 'https://example.gov.in/',
      region: 'All India',
      description: 'Sample Authority official portal.',
      publishedCount: slug === 'thin-auth' ? 1 : 5,
    })),
  };
});

describe('GSC & SEO Metadata Fixes', () => {
  it('generates distinct editorial titles/summaries without workflow text for SBI SCO 31 vs 32 and CMAT', () => {
    const t31 = getPublicOpportunityTitle({
      slug: 'sbi-sco-2026-27-31',
      title: 'Recruitment of Specialist Cadre Officer on regular basis',
      authorityName: 'State Bank of India',
    });
    const t32 = getPublicOpportunityTitle({
      slug: 'sbi-sco-2026-27-32',
      title: 'Recruitment of Specialist Cadre Officer on regular basis',
      authorityName: 'State Bank of India',
    });
    expect(t31).not.toBe(t32);
    expect(t31).toContain('Advt 31');
    expect(t32).toContain('Advt 32');

    const s31 = getPublicOpportunitySummary({
      slug: 'sbi-sco-2026-27-31',
      summary: 'Advt No. CRPD/SCO/2026-27/31. Extract PDF fields, verify any extension.',
    });
    const sCmat = getPublicOpportunitySummary({
      slug: 'nta-cmat-reg-dec2026',
      summary: 'Do not infer exam cycle year from bulletin.',
    });
    expect(PUBLIC_WORKFLOW_TEXT.test(s31)).toBe(false);
    expect(PUBLIC_WORKFLOW_TEXT.test(sCmat)).toBe(false);
  });

  it('keeps compressed meta titles under 60 total characters without ugly ellipsis on RBI Grade A and SSC CGL', () => {
    const rbiTitle = buildOpportunityMetaTitle({
      title:
        'RBI Officers in Grade A (DR) (General) in Combined Seniority Group Cadre - Panel Year 2026',
      vacancySummary: '40 (General/UR 17; EWS 4; OBC 10)',
      lifecycleStatus: 'APPLICATION_OPEN',
    });
    expect(rbiTitle.length).toBeLessThanOrEqual(48);
    expect(rbiTitle).toContain('RBI Grade A');
    expect(rbiTitle).toContain('2026');
    expect(rbiTitle).not.toContain('…');

    const sscTitle = buildOpportunityMetaTitle({
      title: 'SSC Combined Graduate Level Examination 2026',
      vacancySummary: 'Approx. 12,256 tentative vacancies',
    });
    expect(sscTitle.length).toBeLessThanOrEqual(48);
    expect(sscTitle).toContain('12,256 Posts');
  });

  it('enriches meta descriptions to 110-155 chars with verified vacancies and dates', () => {
    const desc = buildMetaDescription(
      'Combined Graduate Level examination conducted by SSC for Group B and C posts.',
      {
        title: 'SSC Combined Graduate Level Examination 2026',
        authorityName: 'Staff Selection Commission (SSC)',
        region: 'All India',
        vacancySummary: 'Approx. 12,256 tentative vacancies',
        applicationCloseAt: '2026-06-22T18:29:59.999Z',
      },
    );
    expect(desc.length).toBeGreaterThanOrEqual(110);
    expect(desc.length).toBeLessThanOrEqual(155);
    expect(desc).toContain('12,256');
  });

  it('builds JobPosting JSON-LD for open EXAM recruitments like RBI Grade A even when sourcePublishedAt is null', () => {
    const now = Date.parse('2026-12-11T00:00:00Z');
    const rbiOpen = {
      ...SAMPLE_OPPORTUNITIES[0]!,
      opportunityType: 'EXAM' as const,
      isSamplePreview: false,
      isTentative: false,
      lifecycleStatus: 'APPLICATION_OPEN' as const,
      publicationStatus: 'PUBLISHED' as const,
      sourcePublishedAt: null,
      applicationOpenAt: '2026-12-03T18:30:00.000Z',
      applicationCloseAt: '2026-12-24T18:29:59.999Z',
    };
    const ld = buildJobPostingJsonLd(
      rbiOpen,
      'RBI Officers in Grade A (DR) (General) 2026',
      'Direct recruitment for 2026.',
      now,
    );
    expect(ld).toMatchObject({
      '@type': 'JobPosting',
      datePosted: '2026-12-03T18:30:00.000Z',
      validThrough: '2026-12-24T18:29:59.999Z',
    });
  });

  it('marks homepage filter/pagination URLs as noindex, follow while keeping / indexable', async () => {
    const { generateMetadata } = await import('@/app/page');
    const unfiltered = await generateMetadata({ searchParams: Promise.resolve({}) });
    expect(unfiltered.robots).toBeUndefined();
    expect(unfiltered.title).toEqual({
      absolute: 'Sarkari Jobs 2026 | Govt Jobs, Exams, Results - AvsarPath',
    });

    const filtered = await generateMetadata({
      searchParams: Promise.resolve({ category: 'ssc', page: '2' }),
    });
    expect(filtered.robots).toEqual({ index: false, follow: true });
    expect(filtered.alternates?.canonical).toBe('/');
  });

  it('marks thin authorities (<= 1 opp) and contact query variants as noindex, follow', async () => {
    const authMod = await import('@/app/authorities/[slug]/page');
    const thinMeta = await authMod.generateMetadata({
      params: Promise.resolve({ slug: 'thin-auth' }),
      searchParams: Promise.resolve({}),
    });
    expect(thinMeta.robots).toEqual({ index: false, follow: true });

    const richMeta = await authMod.generateMetadata({
      params: Promise.resolve({ slug: 'rich-auth' }),
      searchParams: Promise.resolve({}),
    });
    expect(richMeta.robots).toBeUndefined();

    const contactMod = await import('@/app/contact/page');
    const contactQuery = await contactMod.generateMetadata({
      searchParams: Promise.resolve({ opportunity: 'ssc-cgl-2026' }),
    });
    expect(contactQuery.robots).toEqual({ index: false, follow: true });
  });
});

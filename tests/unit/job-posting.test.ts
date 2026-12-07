import { describe, expect, it } from 'vitest';
import { buildJobPostingJsonLd } from '@/lib/job-posting';
import { SAMPLE_OPPORTUNITIES } from '@/lib/sample-data';

const now = Date.parse('2026-12-07T00:00:00Z');
const vacancy = {
  ...SAMPLE_OPPORTUNITIES[0]!,
  opportunityType: 'JOB' as const,
  isSamplePreview: false,
  isTentative: false,
  lifecycleStatus: 'APPLICATION_OPEN' as const,
  publicationStatus: 'PUBLISHED' as const,
  sourcePublishedAt: '2026-12-01T00:00:00Z',
  applicationOpenAt: '2026-12-02T00:00:00Z',
  applicationCloseAt: '2026-12-08T00:00:00Z',
};

describe('JobPosting structured data', () => {
  it('publishes the official deadline for open recruitment', () => {
    expect(buildJobPostingJsonLd(vacancy, 'Recruitment', 'Summary', now)).toMatchObject({
      '@type': 'JobPosting',
      validThrough: vacancy.applicationCloseAt,
    });
  });

  it('omits closed, expired, or undated postings', () => {
    for (const changes of [
      { lifecycleStatus: 'RESULT_DECLARED' as const },
      { applicationCloseAt: '2026-12-07T00:00:00Z' },
      { applicationCloseAt: null },
      { applicationOpenAt: '2026-12-07T01:00:00Z' },
    ]) {
      expect(
        buildJobPostingJsonLd({ ...vacancy, ...changes }, 'Recruitment', 'Summary', now),
      ).toBeNull();
    }
  });
});

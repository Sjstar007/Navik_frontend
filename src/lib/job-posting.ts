import type { OpportunityDetailDto } from '@/types/opportunity';

export function buildJobPostingJsonLd(
  item: OpportunityDetailDto,
  title: string,
  description: string,
  now = Date.now(),
) {
  const { applicationOpenAt, applicationCloseAt, sourcePublishedAt, publishedAt } = item;
  const datePosted = sourcePublishedAt ?? applicationOpenAt ?? publishedAt;
  if (
    item.isSamplePreview ||
    item.publicationStatus !== 'PUBLISHED' ||
    item.lifecycleStatus !== 'APPLICATION_OPEN' ||
    item.isTentative ||
    item.confidenceStatus === 'WITHDRAWN' ||
    !applicationCloseAt ||
    !(Date.parse(applicationCloseAt) > now) ||
    (applicationOpenAt && !(Date.parse(applicationOpenAt) <= now)) ||
    !datePosted ||
    !(Date.parse(datePosted) <= now)
  ) {
    return null;
  }

  const isRecruitment =
    ['JOB', 'APPRENTICESHIP', 'INTERNSHIP', 'FELLOWSHIP'].includes(item.opportunityType) ||
    (item.opportunityType === 'EXAM' &&
      /\b(?:recruitment|direct recruitment|vacanc(?:y|ies)|officers?|assistant|clerk|constables?|sub[- ]?inspectors?|engineers?|managers?|grade\s*[a-d]|specialist|po|so|apprentice|teacher|lecturer|stenographer|mts|je)\b/i.test(
        `${title} ${description}`,
      ));
  if (!isRecruitment) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title,
    description,
    datePosted,
    validThrough: applicationCloseAt,
    hiringOrganization: {
      '@type': 'Organization',
      name: item.authorityName,
      sameAs: item.officialSourceUrl,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        ...(item.region === 'All India' ? {} : { addressRegion: item.region }),
        addressCountry: 'IN',
      },
    },
  };
}

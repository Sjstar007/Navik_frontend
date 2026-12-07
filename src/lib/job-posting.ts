import type { OpportunityDetailDto } from '@/types/opportunity';

export function buildJobPostingJsonLd(
  item: OpportunityDetailDto,
  title: string,
  description: string,
  now = Date.now(),
) {
  const { applicationOpenAt, applicationCloseAt, sourcePublishedAt } = item;
  if (
    item.isSamplePreview ||
    item.publicationStatus !== 'PUBLISHED' ||
    item.lifecycleStatus !== 'APPLICATION_OPEN' ||
    item.isTentative ||
    item.confidenceStatus === 'WITHDRAWN' ||
    !applicationCloseAt ||
    !(Date.parse(applicationCloseAt) > now) ||
    (applicationOpenAt && !(Date.parse(applicationOpenAt) <= now)) ||
    !sourcePublishedAt ||
    !(Date.parse(sourcePublishedAt) <= now)
  ) {
    return null;
  }

  const isRecruitment =
    ['JOB', 'APPRENTICESHIP', 'INTERNSHIP', 'FELLOWSHIP'].includes(item.opportunityType) ||
    (item.opportunityType === 'EXAM' &&
      /\b(?:recruitment|vacanc(?:y|ies)|officer|assistant|clerk|constable)\b/i.test(title));
  if (!isRecruitment) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title,
    description,
    datePosted: sourcePublishedAt,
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

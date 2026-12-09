export type PublicationStatus =
  'DRAFT' | 'NEEDS_REVIEW' | 'APPROVED' | 'PUBLISHED' | 'ARCHIVED' | 'REJECTED';

export type LifecycleStatus =
  | 'EXPECTED'
  | 'TENTATIVE'
  | 'NOTIFIED'
  | 'APPLICATION_OPEN'
  | 'APPLICATION_CLOSED'
  | 'POSTPONED'
  | 'CANCELLED'
  | 'ADMIT_CARD_OUT'
  | 'ANSWER_KEY_OUT'
  | 'RESULT_DECLARED'
  | 'REVISED_RESULT'
  | 'EXPIRED'
  | 'NEEDS_REVIEW';

export type ConfidenceStatus =
  'VERIFIED' | 'PARTIALLY_VERIFIED' | 'TENTATIVE' | 'NEEDS_REVIEW' | 'WITHDRAWN';

export type OpportunityType =
  | 'JOB'
  | 'EXAM'
  | 'ADMIT_CARD'
  | 'ANSWER_KEY'
  | 'RESULT'
  | 'SCHOLARSHIP'
  | 'ADMISSION'
  | 'COURSE'
  | 'SCHEME'
  | 'FELLOWSHIP'
  | 'INTERNSHIP'
  | 'APPRENTICESHIP';

export interface OpportunityEventItem {
  id: string;
  eventType: string;
  eventStatus: string;
  title: string;
  eventAt: string | null;
  confidenceStatus: ConfidenceStatus;
  sourceUrl?: string | null;
}

export interface CorrigendumItemDto {
  id: string;
  noticeReference: string;
  issuedAt: string | null;
  summaryOfChange: string;
  sourceUrl?: string | null;
}

export interface PreviousYearPaperDto {
  id: string;
  year: number;
  title: string;
  paperUrl: string;
  sourceTitle: string | null;
  confidenceStatus: ConfidenceStatus;
}

export interface PublicCampaignDto {
  id: string;
  title: string;
  sponsorName: string;
  description: string;
  ctaLabel: string;
  destinationUrl: string;
  categoryTag: string;
  targetCategory: string | null;
  placement: string;
  disclosure: string;
}

export interface OpportunityCardDto {
  id: string;
  slug: string;
  title: string;
  authorityName: string;
  authoritySlug: string;
  category: string;
  opportunityType: OpportunityType;
  region: string;
  qualification: string | null;
  lifecycleStatus: LifecycleStatus;
  publicationStatus: PublicationStatus;
  confidenceStatus: ConfidenceStatus;
  importantDate: string | null;
  importantDateLabel: string | null;
  applicationOpenAt: string | null;
  applicationCloseAt: string | null;
  updatedAt: string;
  publishedAt: string | null;
  sourcePublishedAt?: string | null;
  noticeYear?: number | null;
  humanVerifiedAt: string | null;
  feeSummary?: string | null;
  isTentative: boolean;
  isSamplePreview?: boolean;
}

export interface OpportunityDetailDto extends OpportunityCardDto {
  summary: string;
  noticeNumber: string | null;
  noticeYear: number | null;
  eligibilitySummary: string | null;
  feeSummary: string | null;
  vacancySummary: string | null;
  ageSummary: string | null;
  officialSourceUrl: string;
  officialActionUrl: string | null;
  officialActionLabel: string | null;
  sourceTitle: string;
  sourcePublishedAt: string | null;
  machineCheckedAt: string | null;
  events: OpportunityEventItem[];
  corrigenda: CorrigendumItemDto[];
  previousYearPapers?: PreviousYearPaperDto[];
  disclaimer: string;
}

export interface PublicEndpointDto {
  code: string | null;
  title: string;
  url: string;
  sourceType: string;
  lastCheckedAt: string | null;
}

export interface AuthorityDto {
  slug: string;
  name: string;
  shortName: string;
  authorityType: string;
  officialDomain: string;
  officialUrl: string;
  region: string;
  description: string;
  publishedCount?: number;
  updatedAt?: string | null;
  publicEndpoints?: PublicEndpointDto[];
}

export interface CategoryApiDto {
  slug: string;
  name: string;
  group: string;
  publishedCount: number;
}

export type OpportunitySortOption = 'updated' | 'deadline' | 'published';

export interface OpportunityQueryParams {
  q?: string;
  category?: string;
  homeCategory?: string;
  authority?: string;
  region?: string;
  type?: OpportunityType | '';
  excludeTypes?: string;
  status?: LifecycleStatus | '';
  qualification?: string;
  sort?: OpportunitySortOption;
  page?: number;
  withPapers?: boolean;
  pageSize?: number;
}

export interface HomeSummaryDto {
  totalPublished: number;
  examsOnlyTotal: number;
  latestUpdatedAt: string | null;
  categoryCounts: {
    all: number;
    'psc-central': number;
    'entrance-board': number;
    police: number;
    'teaching-health': number;
  };
  regionCounts: Array<{ name: string; count: number }>;
}

export interface PaginatedOpportunitiesResponse {
  items: OpportunityCardDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  isSampleData: boolean;
  apiError?: string;
}

export interface CorrectionReportPayload {
  opportunitySlug?: string;
  opportunityTitle?: string;
  reportText: string;
  sourceUrl?: string;
  contactEmail?: string;
}

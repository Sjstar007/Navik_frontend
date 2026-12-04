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

export interface OpportunityCardDto {
  id: string;
  slug: string;
  title: string;
  authorityName: string;
  category: string;
  lifecycleStatus: LifecycleStatus;
  publicationStatus: PublicationStatus;
  importantDate: string | null;
  updatedAt: string;
  humanVerifiedAt: string | null;
  isTentative: boolean;
}

export interface OpportunityDetailDto extends OpportunityCardDto {
  summary: string;
  noticeNumber: string | null;
  region: string;
  eligibilitySummary: string | null;
  feeSummary: string | null;
  vacancySummary: string | null;
  officialSourceUrl: string;
  officialActionUrl: string | null;
  sourceTitle: string;
  sourcePublishedAt: string | null;
  machineCheckedAt: string | null;
  disclaimer: string;
}

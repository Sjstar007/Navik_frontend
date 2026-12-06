export interface AdminOverviewStats {
  publishedCount: number;
  needsReviewCount: number;
  draftCount: number;
  archivedCount: number;
  openReportsCount: number;
  activeCampaignsCount: number;
  totalPapersCount: number;
  authoritiesCount: number;
  brokenEndpointsRecent: number;
}

export interface AdminAuthorityOption {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  region: string;
  officialDomain: string;
}

export interface AdminOpportunityListItem {
  id: string;
  externalId: string | null;
  slug: string;
  title: string;
  category: string;
  opportunityType: string;
  region: string;
  authorityId: string;
  authorityName: string;
  authorityShortName: string | null;
  publicationStatus: string;
  lifecycleStatus: string;
  confidenceStatus: string;
  feeSummary: string | null;
  applicationCloseAt: string | null;
  humanVerifiedAt: string | null;
  updatedAt: string;
  papersCount: number;
  eventsCount: number;
  corrigendaCount: number;
}

export interface AdminOpportunityDetail {
  id: string;
  externalId: string | null;
  slug: string;
  title: string;
  category: string;
  opportunityType: string;
  authorityId: string;
  authority: { id: string; name: string; shortName: string | null; slug: string };
  region: string;
  noticeNumber: string | null;
  noticeYear: number | null;
  qualification: string | null;
  summary: string;
  eligibilitySummary: string | null;
  feeSummary: string | null;
  vacancySummary: string | null;
  ageSummary: string | null;
  officialSourceUrl: string;
  officialActionUrl: string | null;
  officialActionLabel: string | null;
  sourceTitle: string | null;
  sourcePublishedAt: string | null;
  publicationStatus: string;
  lifecycleStatus: string;
  confidenceStatus: string;
  isTentative: boolean;
  applicationOpenAt: string | null;
  applicationCloseAt: string | null;
  events: Array<{
    id: string;
    eventType: string;
    eventStatus: string;
    title: string | null;
    eventAt: string | null;
    confidenceStatus: string;
  }>;
  corrigenda: Array<{
    id: string;
    noticeReference: string;
    issuedAt: string | null;
    summaryOfChange: string;
  }>;
  previousYearPapers: Array<{
    id: string;
    year: number;
    title: string;
    paperUrl: string;
    sourceTitle: string | null;
    confidenceStatus: string;
  }>;
  versions: Array<{
    id: string;
    versionNumber: number;
    changedFields: string[];
    changeReason: string;
    actorEmail: string;
    createdAt: string;
  }>;
}

export interface AdminCampaignItem {
  id: string;
  title: string;
  sponsorName: string;
  description: string;
  ctaLabel: string;
  destinationUrl: string;
  categoryTag: string;
  targetCategory: string | null;
  placement: 'HOMEPAGE_SPONSORED' | 'SEARCH_SIDEBAR' | 'CATEGORY_BANNER';
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'ENDED';
  priority: number;
  startsAt: string | null;
  endsAt: string | null;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCorrectionReportItem {
  id: string;
  opportunityId: string | null;
  opportunityTitle: string | null;
  opportunitySlug: string | null;
  reportText: string;
  sourceUrl: string | null;
  contactEmail: string | null;
  status: 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';
  resolutionNote: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

export interface AdminSourceEndpointItem {
  id: string;
  title: string;
  url: string;
  authorityName: string;
  rightsStatus: string;
  lastCheckedAt: string | null;
  lastRun: {
    result: string;
    httpStatus: number | null;
    detailsSafe: string | null;
    startedAt: string;
  } | null;
}

export async function adminProxyFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const cleanPath = path.replace(/^\/+/, '');
  const res = await fetch(`/api/admin/proxy/${cleanPath}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });

  const text = await res.text();
  let json: { data?: T; error?: { message?: string } } = {};
  try {
    json = JSON.parse(text) as { data?: T; error?: { message?: string } };
  } catch {
    if (!res.ok) throw new Error(text || `Request failed (${res.status})`);
  }

  if (!res.ok) {
    throw new Error(json.error?.message || `Admin API error (${res.status})`);
  }

  return json.data as T;
}

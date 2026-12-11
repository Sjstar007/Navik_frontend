import { cache } from 'react';
import { ApiClientError, apiFetch } from './api-client';
import { AUTHORITIES_CATALOG, REGION_OPTIONS } from './catalog-config';
import { isSamplePreviewEnabled } from './env';
import { SAMPLE_OPPORTUNITIES } from './sample-data';
import { getPublicOpportunityTitle } from './seo';
import type {
  AuthorityDto,
  CategoryApiDto,
  CorrectionReportPayload,
  OpportunityCardDto,
  OpportunityDetailDto,
  OpportunityQueryParams,
  PaginatedOpportunitiesResponse,
  PublicCampaignDto,
} from '@/types/opportunity';

const ABBREVIATION_SYNONYMS: Record<string, string[]> = {
  cgl: ['combined graduate level', 'ssc'],
  ibps: ['banking', 'institute of banking personnel selection'],
  sbi: ['state bank of india', 'banking'],
  rrb: ['railway', 'railways', 'ntpc'],
  rpsc: ['rajasthan', 'ras'],
  hssc: ['haryana', 'cet'],
  nsp: ['scholarship', 'national scholarship portal'],
};

function matchesWordOrPhrase(text: string, term: string): boolean {
  if (term.includes(' ') || term.length > 3) {
    return text.includes(term);
  }
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
}

function matchesSearchQuery(item: OpportunityDetailDto, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const tokens = q.split(/\s+/).filter(Boolean);
  const searchableText = [
    item.title,
    item.authorityName,
    item.authoritySlug,
    item.category,
    item.region,
    item.noticeNumber ?? '',
    item.qualification ?? '',
    item.summary,
  ]
    .join(' ')
    .toLowerCase();

  return tokens.every((token) => {
    if (token === 'ssc') return item.authoritySlug.toLowerCase() === 'ssc';
    if (matchesWordOrPhrase(searchableText, token)) return true;
    const aliases = ABBREVIATION_SYNONYMS[token];
    return aliases ? aliases.some((alias) => matchesWordOrPhrase(searchableText, alias)) : false;
  });
}

function toCardDto(item: OpportunityDetailDto): OpportunityCardDto {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    authorityName: item.authorityName,
    authoritySlug: item.authoritySlug,
    category: item.category,
    opportunityType: item.opportunityType,
    region: item.region,
    qualification: item.qualification,
    lifecycleStatus: item.lifecycleStatus,
    publicationStatus: item.publicationStatus,
    confidenceStatus: item.confidenceStatus,
    importantDate: item.importantDate,
    importantDateLabel: item.importantDateLabel,
    applicationOpenAt: item.applicationOpenAt,
    applicationCloseAt: item.applicationCloseAt,
    updatedAt: item.updatedAt,
    publishedAt: item.publishedAt,
    humanVerifiedAt: item.humanVerifiedAt,
    isTentative: item.isTentative,
    isSamplePreview: item.isSamplePreview,
  };
}

function filterSampleOpportunities(params: OpportunityQueryParams): PaginatedOpportunitiesResponse {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 12));

  let filtered = SAMPLE_OPPORTUNITIES.filter((item) => item.publicationStatus === 'PUBLISHED');

  if (params.withPapers) {
    filtered = filtered.filter((item) =>
      item.previousYearPapers?.some(({ paperUrl }) => /^https?:\/\//i.test(paperUrl)),
    );
  }

  if (params.excludeTypes) {
    const excluded = params.excludeTypes.split(',');
    filtered = filtered.filter((item) => !excluded.includes(item.opportunityType));
  }

  if (params.q) {
    filtered = filtered.filter((item) => matchesSearchQuery(item, params.q ?? ''));
  }
  if (params.category) {
    const cat = params.category.toLowerCase();
    filtered = filtered.filter(
      (item) => item.category.toLowerCase() === cat || item.opportunityType.toLowerCase() === cat,
    );
  }
  if (params.authority) {
    const auth = params.authority.toLowerCase();
    filtered = filtered.filter((item) => item.authoritySlug.toLowerCase() === auth);
  }
  if (params.region) {
    const reg = params.region.toLowerCase();
    filtered = filtered.filter((item) => item.region.toLowerCase() === reg);
  }
  if (params.type) {
    filtered = filtered.filter((item) => item.opportunityType === params.type);
  }
  if (params.status) {
    filtered = filtered.filter((item) => item.lifecycleStatus === params.status);
  }
  if (params.qualification) {
    const qual = params.qualification.toLowerCase();
    filtered = filtered.filter((item) => (item.qualification ?? '').toLowerCase() === qual);
  }

  const sort = params.sort ?? 'updated';
  filtered = [...filtered].sort((a, b) => {
    if (sort === 'deadline') {
      const aTime = a.applicationCloseAt ? new Date(a.applicationCloseAt).getTime() : Infinity;
      const bTime = b.applicationCloseAt ? new Date(b.applicationCloseAt).getTime() : Infinity;
      return aTime - bTime;
    }
    if (sort === 'published') {
      const aTime = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const bTime = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return bTime - aTime;
    }
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const offset = (page - 1) * pageSize;

  return {
    items: filtered.slice(offset, offset + pageSize).map(toCardDto),
    total,
    page,
    pageSize,
    totalPages,
    isSampleData: true,
  };
}

function buildQueryString(params: OpportunityQueryParams): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.category) sp.set('category', params.category);
  if (params.homeCategory) sp.set('homeCategory', params.homeCategory);
  if (params.authority) sp.set('authority', params.authority);
  if (params.region) sp.set('region', params.region);
  if (params.type) sp.set('type', params.type);
  if (params.excludeTypes) sp.set('excludeTypes', params.excludeTypes);
  if (params.status) sp.set('status', params.status);
  if (params.qualification) sp.set('qualification', params.qualification);
  if (params.sort) sp.set('sort', params.sort);
  if (params.page && params.page > 1) sp.set('page', String(params.page));
  if (params.withPapers) sp.set('withPapers', '1');
  if (params.pageSize) sp.set('pageSize', String(params.pageSize));
  const str = sp.toString();
  return str ? `?${str}` : '';
}

const PUBLIC_REVALIDATE_INIT = { next: { revalidate: 3600 } } as const;

export async function fetchOpportunities(
  params: OpportunityQueryParams = {},
): Promise<PaginatedOpportunitiesResponse> {
  try {
    const queryString = buildQueryString(params);
    const res = await apiFetch<{ data: PaginatedOpportunitiesResponse }>(
      `/opportunities${queryString}`,
      PUBLIC_REVALIDATE_INIT,
    );
    return {
      ...res.data,
      items: res.data.items.map((item) => ({ ...item, title: getPublicOpportunityTitle(item) })),
      isSampleData: false,
    };
  } catch (error) {
    if (isSamplePreviewEnabled()) {
      return filterSampleOpportunities(params);
    }

    return {
      items: [],
      total: 0,
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 12,
      totalPages: 1,
      isSampleData: false,
      apiError: error instanceof Error ? error.message : 'Unable to load opportunities right now.',
    };
  }
}

export async function fetchAllPublishedOpportunities(
  filters: OpportunityQueryParams = {},
): Promise<PaginatedOpportunitiesResponse> {
  const query = { ...filters, pageSize: 100 };
  const firstPage = await fetchOpportunities({ ...query, page: 1 });
  if (firstPage.apiError || firstPage.totalPages <= 1) return firstPage;

  const items = [...firstPage.items];
  for (let page = 2; page <= firstPage.totalPages; page += 4) {
    const batchSize = Math.min(4, firstPage.totalPages - page + 1);
    const batch = await Promise.all(
      Array.from({ length: batchSize }, (_, index) =>
        fetchOpportunities({ ...query, page: page + index }),
      ),
    );
    for (const result of batch) {
      if (result.apiError || result.isSampleData !== firstPage.isSampleData) {
        return {
          ...firstPage,
          items: [],
          apiError: 'The complete opportunity inventory is unavailable.',
        };
      }
      items.push(...result.items);
    }
  }

  const uniqueItems = [...new Map(items.map((item) => [item.slug, item])).values()];
  if (uniqueItems.length !== firstPage.total) {
    return {
      ...firstPage,
      items: [],
      apiError: 'The opportunity inventory changed while loading.',
    };
  }

  return { ...firstPage, items: uniqueItems };
}

export interface RegionApiDto {
  name: string;
  publishedCount: number;
}

export async function fetchRegions(): Promise<RegionApiDto[]> {
  try {
    const res = await apiFetch<{ data: RegionApiDto[] }>('/regions', PUBLIC_REVALIDATE_INIT);
    return res.data;
  } catch {
    return REGION_OPTIONS.map((name) => ({ name, publishedCount: 0 }));
  }
}

export const fetchOpportunityBySlug = cache(
  async (
    slug: string,
  ): Promise<{
    item: OpportunityDetailDto | null;
    isSampleData: boolean;
  }> => {
    const path = `/opportunities/${encodeURIComponent(slug)}`;
    for (let attempt = 0; ; attempt += 1) {
      try {
        const res = await apiFetch<{ data: OpportunityDetailDto }>(path, {
          ...PUBLIC_REVALIDATE_INIT,
          signal: AbortSignal.timeout(3500),
        });
        return { item: res.data, isSampleData: false };
      } catch (error) {
        if (isSamplePreviewEnabled()) {
          const found =
            SAMPLE_OPPORTUNITIES.find(
              (entry) => entry.slug === slug && entry.publicationStatus === 'PUBLISHED',
            ) ?? null;
          return { item: found, isSampleData: Boolean(found) };
        }
        if (error instanceof ApiClientError && error.status === 404) {
          return { item: null, isSampleData: false };
        }
        if (attempt === 1 || (error instanceof ApiClientError && error.status < 500)) {
          throw error;
        }
      }
    }
  },
);

export async function fetchAuthorities(): Promise<AuthorityDto[]> {
  try {
    const res = await apiFetch<{ data: AuthorityDto[] }>('/authorities', PUBLIC_REVALIDATE_INIT);
    return res.data;
  } catch {
    return AUTHORITIES_CATALOG;
  }
}

export async function fetchAuthorityBySlug(slug: string): Promise<AuthorityDto | null> {
  try {
    const res = await apiFetch<{ data: AuthorityDto }>(
      `/authorities/${encodeURIComponent(slug)}`,
      PUBLIC_REVALIDATE_INIT,
    );
    return res.data;
  } catch {
    return AUTHORITIES_CATALOG.find((a) => a.slug === slug) ?? null;
  }
}

export interface PublicEventApiItem {
  id: string;
  eventType: string;
  eventStatus: string;
  title: string;
  eventAt: string | null;
  confidenceStatus: string;
  sourceUrl: string | null;
  opportunitySlug: string;
  opportunityTitle: string;
  authorityName: string;
  authoritySlug: string;
}

export async function fetchUpcomingEvents(pageSize = 5): Promise<PublicEventApiItem[]> {
  try {
    const res = await apiFetch<{ data: { items: PublicEventApiItem[] } }>(
      `/events?upcoming=true&pageSize=${pageSize}`,
      PUBLIC_REVALIDATE_INIT,
    );
    return res.data.items;
  } catch {
    return [];
  }
}

export async function fetchCategories(): Promise<CategoryApiDto[]> {
  try {
    const res = await apiFetch<{ data: CategoryApiDto[] }>('/categories', PUBLIC_REVALIDATE_INIT);
    return res.data;
  } catch {
    return [];
  }
}

export async function fetchActiveCampaigns(
  placement = 'HOMEPAGE_SPONSORED',
): Promise<PublicCampaignDto[]> {
  try {
    const res = await apiFetch<{ data: PublicCampaignDto[] }>(
      `/campaigns?placement=${encodeURIComponent(placement)}`,
      PUBLIC_REVALIDATE_INIT,
    );
    return res.data;
  } catch {
    return [];
  }
}

export async function submitCorrectionReport(
  payload: CorrectionReportPayload,
): Promise<{ status: 'submitted'; message: string }> {
  await apiFetch('/correction-reports', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return {
    status: 'submitted',
    message: 'Thank you. Your correction report has been recorded for editorial review.',
  };
}

export const fetchHindiAuthorityTranslation = cache(async (slug: string) => {
  try {
    const result = await apiFetch<{ data: { name: string; description: string } }>(
      `/authorities/${encodeURIComponent(slug)}/translations/hi`,
      PUBLIC_REVALIDATE_INIT,
    );
    return result.data;
  } catch {
    return null;
  }
});

export interface HindiOpportunityTranslation {
  slug: string;
  title: string;
  summary: string;
  eligibility: string;
  qualification: string;
}

export async function fetchHindiOpportunityTranslations(slugs: string[]) {
  if (!slugs.length) return new Map<string, HindiOpportunityTranslation>();
  try {
    const query = new URLSearchParams({ slugs: slugs.join(',') });
    const result = await apiFetch<{ data: HindiOpportunityTranslation[] }>(
      `/opportunity-translations/hi?${query}`,
      PUBLIC_REVALIDATE_INIT,
    );
    return new Map(result.data.map((row) => [row.slug, row]));
  } catch {
    return new Map<string, HindiOpportunityTranslation>();
  }
}

import type { MetadataRoute } from 'next';
import {
  ALL_JOB_HUBS,
  AUTHORITIES_CATALOG,
  CATEGORY_HUBS,
  EXAM_DETAIL_HUBS,
  PREPARATION_GUIDES,
} from '@/lib/catalog-config';
import { getApiBaseUrl } from '@/lib/env';
import { fetchAllPublishedOpportunities, fetchAuthorities } from '@/lib/opportunities-service';
import { getSiteBaseUrl } from '@/lib/seo';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteBaseUrl();
  const [opportunities, liveAuthorities] = await Promise.all([
    fetchAllPublishedOpportunities(),
    fetchAuthorities(),
  ]);

  if (opportunities.apiError && new URL(getApiBaseUrl()).hostname !== 'localhost') {
    throw new Error(`Cannot publish a partial sitemap: ${opportunities.apiError}`);
  }

  const paths = [
    '/',
    '/about',
    '/discover',
    '/past-papers',
    '/how-we-verify',
    '/correction-policy',
    '/privacy',
    '/terms',
    '/disclaimer',
    '/contact',
    '/authorities',
    '/guides',
    ...Object.values(CATEGORY_HUBS).map((hub) => hub.href),
    ...ALL_JOB_HUBS.map((hub) => hub.href),
    ...Object.keys(EXAM_DETAIL_HUBS).map((slug) => `/exams/${slug}`),
  ];

  const authorities = liveAuthorities.length > 0 ? liveAuthorities : AUTHORITIES_CATALOG;
  const entries = [
    ...paths.map((path) => ({ url: `${baseUrl}${path}` })),
    ...PREPARATION_GUIDES.map((guide) => ({
      url: `${baseUrl}/guides/${guide.slug}`,
      lastModified: guide.updatedAt,
    })),
    ...authorities
      .filter((authority) => (authority.publishedCount ?? 0) > 1)
      .map((authority) => ({
        url: `${baseUrl}/authorities/${authority.slug}`,
        lastModified: authority.updatedAt ?? undefined,
      })),
    ...opportunities.items
      .filter((item) => !opportunities.isSampleData && !item.isSamplePreview)
      .map((item) => ({
        url: `${baseUrl}/opportunities/${item.slug}`,
        lastModified: item.updatedAt,
      })),
  ];

  return [...new Map(entries.map((entry) => [entry.url, entry])).values()];
}

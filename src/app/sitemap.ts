import type { MetadataRoute } from 'next';
import {
  ALL_JOB_HUBS,
  AUTHORITIES_CATALOG,
  CATEGORY_HUBS,
  EXAM_DETAIL_HUBS,
  PREPARATION_GUIDES,
} from '@/lib/catalog-config';
import { getApiBaseUrl } from '@/lib/env';
import {
  fetchAllPublishedOpportunities,
  fetchAuthorities,
  fetchHindiOpportunityTranslations,
} from '@/lib/opportunities-service';
import { getSiteBaseUrl } from '@/lib/seo';

// Regenerate hourly so newly published opportunities reach crawlers without
// waiting for the next deploy.
export const revalidate = 3600;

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
    '/hi',
    '/hi/authorities',
    ...Object.values(CATEGORY_HUBS).map((hub) => hub.href),
    ...ALL_JOB_HUBS.map((hub) => hub.href),
    ...Object.keys(EXAM_DETAIL_HUBS).map((slug) => `/exams/${slug}`),
  ];

  const published = opportunities.items.filter(
    (item) => !opportunities.isSampleData && !item.isSamplePreview,
  );

  // Only list Hindi opportunity pages that actually have a Hindi translation;
  // untranslated ones are English duplicates and stay noindexed.
  const hindiSlugs = new Set<string>();
  const chunks: string[][] = [];
  for (let index = 0; index < published.length; index += 20) {
    chunks.push(published.slice(index, index + 20).map((item) => item.slug));
  }
  const translationMaps = await Promise.all(
    chunks.map((chunk) => fetchHindiOpportunityTranslations(chunk)),
  );
  translationMaps.forEach((translations) =>
    translations.forEach((_, slug) => hindiSlugs.add(slug)),
  );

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
    ...published.map((item) => ({
      url: `${baseUrl}/opportunities/${item.slug}`,
      lastModified: item.updatedAt,
    })),
    ...published
      .filter((item) => hindiSlugs.has(item.slug))
      .map((item) => ({
        url: `${baseUrl}/hi/opportunities/${item.slug}`,
        lastModified: item.updatedAt,
      })),
  ];

  return [...new Map(entries.map((entry) => [entry.url, entry])).values()];
}

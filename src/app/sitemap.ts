import type { MetadataRoute } from 'next';
import {
  ALL_JOB_HUBS,
  AUTHORITIES_CATALOG,
  CATEGORY_HUBS,
  EXAM_DETAIL_HUBS,
  PREPARATION_GUIDES,
} from '@/lib/catalog-config';
import { publicEnv } from '@/lib/env';
import { fetchAllPublishedOpportunities, fetchAuthorities } from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '');
  const now = new Date();

  const [opportunitiesRes, liveAuthorities] = await Promise.all([
    fetchAllPublishedOpportunities(100),
    fetchAuthorities(),
  ]);

  const staticPaths = [
    '/',
    '/about',
    '/how-we-verify',
    '/correction-policy',
    '/privacy',
    '/terms',
    '/disclaimer',
    '/contact',
    '/authorities',
    '/guides',
  ];

  const categoryPaths = Object.values(CATEGORY_HUBS).map((hub) => hub.href);
  const jobHubPaths = ALL_JOB_HUBS.map((hub) => hub.href);
  const examHubPaths = Object.keys(EXAM_DETAIL_HUBS).map((slug) => `/exams/${slug}`);
  const guidePaths = PREPARATION_GUIDES.map((guide) => `/guides/${guide.slug}`);

  const authorityList = liveAuthorities.length > 0 ? liveAuthorities : AUTHORITIES_CATALOG;
  const authorityPaths = authorityList.map((auth) => `/authorities/${auth.slug}`);

  const staticEntries: MetadataRoute.Sitemap = Array.from(
    new Set([
      ...staticPaths,
      ...categoryPaths,
      ...jobHubPaths,
      ...examHubPaths,
      ...authorityPaths,
      ...guidePaths,
    ]),
  ).map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: path === '/' || path === '/updates' || path === '/exams' ? 'daily' : 'weekly',
    priority: path === '/' ? 1 : path === '/exams' || path === '/updates' ? 0.9 : 0.7,
  }));

  const opportunityEntries: MetadataRoute.Sitemap = opportunitiesRes.isSampleData
    ? []
    : opportunitiesRes.items.map((item) => ({
        url: `${baseUrl}/opportunities/${item.slug}`,
        lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
        changeFrequency: 'daily',
        priority: 0.85,
      }));

  return [...staticEntries, ...opportunityEntries];
}

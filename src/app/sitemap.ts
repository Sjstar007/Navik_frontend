import type { MetadataRoute } from 'next';
import {
  ALL_JOB_HUBS,
  AUTHORITIES_CATALOG,
  CATEGORY_HUBS,
  EXAM_DETAIL_HUBS,
  PREPARATION_GUIDES,
} from '@/lib/catalog-config';
import { publicEnv } from '@/lib/env';
import {
  fetchAllPublishedOpportunities,
  fetchAuthorities,
  fetchHomeSummary,
} from '@/lib/opportunities-service';

export const dynamic = 'force-dynamic';

const SITE_BASELINE_UPDATED_AT = new Date('2026-12-06T00:00:00.000Z');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '');

  const [opportunitiesRes, liveAuthorities, summary] = await Promise.all([
    fetchAllPublishedOpportunities(100),
    fetchAuthorities(),
    fetchHomeSummary(),
  ]);

  const latestFeedDate = summary?.latestUpdatedAt
    ? new Date(summary.latestUpdatedAt)
    : SITE_BASELINE_UPDATED_AT;

  const staticPages: Array<{
    path: string;
    lastModified: Date;
    changeFrequency: 'daily' | 'weekly';
    priority: number;
  }> = [
    { path: '/', lastModified: latestFeedDate, changeFrequency: 'daily', priority: 1 },
    {
      path: '/about',
      lastModified: SITE_BASELINE_UPDATED_AT,
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      path: '/how-we-verify',
      lastModified: SITE_BASELINE_UPDATED_AT,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      path: '/correction-policy',
      lastModified: SITE_BASELINE_UPDATED_AT,
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      path: '/privacy',
      lastModified: SITE_BASELINE_UPDATED_AT,
      changeFrequency: 'weekly',
      priority: 0.5,
    },
    {
      path: '/terms',
      lastModified: SITE_BASELINE_UPDATED_AT,
      changeFrequency: 'weekly',
      priority: 0.5,
    },
    {
      path: '/disclaimer',
      lastModified: SITE_BASELINE_UPDATED_AT,
      changeFrequency: 'weekly',
      priority: 0.5,
    },
    {
      path: '/contact',
      lastModified: SITE_BASELINE_UPDATED_AT,
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      path: '/authorities',
      lastModified: latestFeedDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      path: '/guides',
      lastModified: new Date('2026-12-01T00:00:00.000Z'),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
  ];

  const categoryEntries: MetadataRoute.Sitemap = Object.values(CATEGORY_HUBS).map((hub) => ({
    url: `${baseUrl}${hub.href}`,
    lastModified: latestFeedDate,
    changeFrequency: hub.slug === 'updates' || hub.slug === 'exams' ? 'daily' : 'weekly',
    priority: hub.slug === 'updates' || hub.slug === 'exams' || hub.slug === 'jobs' ? 0.9 : 0.75,
  }));

  const jobHubEntries: MetadataRoute.Sitemap = ALL_JOB_HUBS.map((hub) => ({
    url: `${baseUrl}${hub.href}`,
    lastModified: latestFeedDate,
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  const examHubEntries: MetadataRoute.Sitemap = Object.keys(EXAM_DETAIL_HUBS).map((slug) => ({
    url: `${baseUrl}/exams/${slug}`,
    lastModified: latestFeedDate,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const guideEntries: MetadataRoute.Sitemap = PREPARATION_GUIDES.map((guide) => ({
    url: `${baseUrl}/guides/${guide.slug}`,
    lastModified: new Date(guide.updatedAt),
    changeFrequency: 'weekly',
    priority: 0.75,
  }));

  const authorityList = liveAuthorities.length > 0 ? liveAuthorities : AUTHORITIES_CATALOG;
  const authorityEntries: MetadataRoute.Sitemap = authorityList.map((auth) => ({
    url: `${baseUrl}/authorities/${auth.slug}`,
    lastModified: auth.updatedAt ? new Date(auth.updatedAt) : SITE_BASELINE_UPDATED_AT,
    changeFrequency: 'weekly',
    priority: 0.75,
  }));

  const opportunityEntries: MetadataRoute.Sitemap = opportunitiesRes.isSampleData
    ? []
    : opportunitiesRes.items.map((item) => ({
        url: `${baseUrl}/opportunities/${item.slug}`,
        lastModified: item.updatedAt ? new Date(item.updatedAt) : SITE_BASELINE_UPDATED_AT,
        changeFrequency: 'daily',
        priority: 0.85,
      }));

  const seenUrls = new Set<string>();
  const combined = [
    ...staticPages.map((entry) => ({
      url: `${baseUrl}${entry.path}`,
      lastModified: entry.lastModified,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    })),
    ...categoryEntries,
    ...jobHubEntries,
    ...examHubEntries,
    ...guideEntries,
    ...authorityEntries,
    ...opportunityEntries,
  ];

  return combined.filter((entry) => {
    if (seenUrls.has(entry.url)) return false;
    seenUrls.add(entry.url);
    return true;
  });
}

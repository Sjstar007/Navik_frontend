import type { MetadataRoute } from 'next';
import {
  AUTHORITIES_CATALOG,
  CATEGORY_HUBS,
  PREPARATION_GUIDES,
  PRIMARY_JOB_HUBS,
} from '@/lib/catalog-config';
import { publicEnv } from '@/lib/env';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '');
  const now = new Date();

  const staticPaths = [
    '',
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
  const jobHubPaths = PRIMARY_JOB_HUBS.map((hub) => hub.href);
  const authorityPaths = AUTHORITIES_CATALOG.map((auth) => `/authorities/${auth.slug}`);
  const guidePaths = PREPARATION_GUIDES.map((guide) => `/guides/${guide.slug}`);

  const allPaths = Array.from(
    new Set([...staticPaths, ...categoryPaths, ...jobHubPaths, ...authorityPaths, ...guidePaths]),
  );

  return allPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: path === '' || path === '/updates' ? 'daily' : 'weekly',
    priority: path === '' ? 1 : 0.7,
  }));
}

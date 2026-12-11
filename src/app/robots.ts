import type { MetadataRoute } from 'next';
import { publicEnv } from '@/lib/env';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '');
  return {
    rules: [
      ...['*', 'OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot'].map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: ['/admin/', '/vault/', '/api/'],
      })),
      {
        userAgent: ['GPTBot', 'MJ12bot'],
        disallow: '/',
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

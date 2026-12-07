import type { MetadataRoute } from 'next';
import { publicEnv } from '@/lib/env';

export default function manifest(): MetadataRoute.Manifest {
  const appName = publicEnv.NEXT_PUBLIC_APP_NAME;

  return {
    name: `${appName} — Verified Sarkari Jobs & Exams`,
    short_name: appName,
    description:
      'Verified Indian government jobs, competitive exams, admit cards, answer keys, and official results with direct official portal links.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FBF9F5',
    theme_color: '#E8622C',
    icons: [
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}

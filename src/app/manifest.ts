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
        src: '/assets/avsarpath.png',
        sizes: '2017x780',
        type: 'image/png',
      },
    ],
  };
}

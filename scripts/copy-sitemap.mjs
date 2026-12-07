import { copyFile } from 'node:fs/promises';

// Host the build's XML alongside other static assets so crawlers can reach it
// even when the Next.js render worker is under load.
await copyFile('.next/server/app/sitemap.xml.body', '.open-next/assets/sitemap.xml');

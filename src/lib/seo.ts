import { publicEnv } from './env';

export function getSiteBaseUrl(): string {
  return publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '');
}

export interface JsonLdBreadcrumbItem {
  name: string;
  itemPath: string;
}

export function buildBreadcrumbJsonLd(items: JsonLdBreadcrumbItem[]) {
  const baseUrl = getSiteBaseUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: entry.name,
      item: `${baseUrl}${entry.itemPath.startsWith('/') ? entry.itemPath : `/${entry.itemPath}`}`,
    })),
  };
}

export function buildWebsiteAndOrganizationJsonLd() {
  const baseUrl = getSiteBaseUrl();
  const appName = publicEnv.NEXT_PUBLIC_APP_NAME;

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: appName,
      alternateName: `${appName}.com`,
      url: `${baseUrl}/`,
      logo: `${baseUrl}/assets/avsarpath.png`,
      description:
        'Independent Indian public-opportunity discovery platform for verified Sarkari jobs, government exams, admit cards, answer keys, and results.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: appName,
      url: `${baseUrl}/`,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${baseUrl}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];
}

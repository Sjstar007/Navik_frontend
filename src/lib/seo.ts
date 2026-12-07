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
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/icon-512x512.png`,
        width: 512,
        height: 512,
      },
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

const WORKFLOW_LINE_PATTERNS = [
  /next step:[\s\S]*$/i,
  /scrapling fetcher[\s\S]*$/i,
  /\bnot verified on official page[^.]*\.?/gi,
  /\buse \d+ as advertised\.?/gi,
  /\barchive row\.?/gi,
  /\bbefore publishing[^.]*\.?/gi,
  /\bwas not yet captured at research time[^.]*\.?/gi,
  /\bwere not yet captured at research time[^.]*\.?/gi,
  /\bper secondary sources\b:?/gi,
];

export function sanitizePublicSummary(
  rawSummary: string | null | undefined,
  context: { title: string; authorityName: string; region: string },
): string {
  let cleaned = (rawSummary ?? '').trim();
  cleaned = cleaned
    .replace(/\b(Post\/Programme|Pay\/Benefit|Selection):\s*/gi, '')
    .replace(/\s+/g, ' ');

  for (const pattern of WORKFLOW_LINE_PATTERNS) {
    cleaned = cleaned.replace(pattern, '');
  }

  cleaned = cleaned
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .replace(/[;,\s]+$/, '')
    .trim();

  if (cleaned.length < 35) {
    return `${context.title} conducted by ${context.authorityName} (${context.region}). Check verified dates, fees, eligibility, and official notice link on ${publicEnv.NEXT_PUBLIC_APP_NAME}.`;
  }

  return cleaned.endsWith('.') ? cleaned : `${cleaned}.`;
}

export function buildMetaDescription(
  rawSummary: string | null | undefined,
  context: { title: string; authorityName: string; region: string },
): string {
  const clean = sanitizePublicSummary(rawSummary, context);
  if (clean.length <= 155) {
    return clean;
  }
  const sliced = clean.slice(0, 152);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = lastSpace > 90 ? sliced.slice(0, lastSpace) : sliced;
  return `${trimmed.replace(/[.,;:\s]+$/, '')}...`;
}

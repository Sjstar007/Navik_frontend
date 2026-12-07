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
  /(?:^|(?<=[.!?]\s))[^.!?]*\b(?:extract PDF fields|verify any|to confirm from|do not infer|fetched via Scrapling|confirm on official notice)\b.*$/i,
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
    return `${context.title} conducted by ${context.authorityName} (${context.region}). Check verified dates, fees, eligibility, and the official notice on ${publicEnv.NEXT_PUBLIC_APP_NAME}.`;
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

export const PUBLIC_WORKFLOW_TEXT =
  /\b(?:extract PDF fields|verify any|to confirm from|do not infer|fetched via Scrapling|confirm on official notice)\b/i;

const EDITORIAL_COPY: Record<string, { title: string; summary: string }> = {
  'sbi-sco-2026-27-31': {
    title: 'SBI Specialist Cadre Officer Recruitment (Advt 31)',
    summary:
      'SBI Specialist Cadre Officer recruitment under Advt CRPD/SCO/2026-27/31. See the application deadline and official SBI careers link.',
  },
  'sbi-sco-2026-27-32': {
    title: 'SBI Specialist Cadre Officer Recruitment (Advt 32)',
    summary:
      'SBI Specialist Cadre Officer recruitment under Advt CRPD/SCO/2026-27/32. See the application deadline and official SBI careers link.',
  },
  'nta-cmat-reg-dec2026': {
    title: 'NTA CMAT Registration and Fee Payment',
    summary:
      'CMAT registration and fee payment dates, with the official National Testing Agency notices link for the application window.',
  },
};

export function getPublicOpportunityTitle(item: {
  slug: string;
  title: string;
  authorityName: string;
}) {
  if (!PUBLIC_WORKFLOW_TEXT.test(item.title) && !/^sbi-sco-2026-27-3[12]$/.test(item.slug)) {
    return item.title;
  }
  return EDITORIAL_COPY[item.slug]?.title ?? `${item.authorityName} opportunity`;
}

export function getPublicOpportunitySummary(item: { slug: string; summary: string }) {
  const replacement = EDITORIAL_COPY[item.slug]?.summary;
  return PUBLIC_WORKFLOW_TEXT.test(item.summary) && replacement ? replacement : item.summary;
}

export function buildOpportunityMetaTitle(title: string) {
  const budget = 60 - ` - ${publicEnv.NEXT_PUBLIC_APP_NAME}`.length;
  if (title.length <= budget) return title;

  const year = title.match(/\b20\d{2}(?:[-–]\d{2})?\b/)?.[0];
  const ending = year ? ` … ${year}` : '…';
  const prefix = title.slice(0, budget - ending.length);
  const split = prefix.lastIndexOf(' ');
  const shortened = (split > 0 ? prefix.slice(0, split) : prefix).replace(/[\s,:;–-]+$/, '');
  return year && shortened.includes(year) ? `${shortened}…` : `${shortened}${ending}`;
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

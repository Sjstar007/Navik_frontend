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

export interface MetaDescriptionContext {
  title: string;
  authorityName: string;
  region: string;
  vacancySummary?: string | null;
  applicationCloseAt?: string | null;
  importantDate?: string | null;
  importantDateLabel?: string | null;
  lifecycleStatus?: string | null;
}

function formatMetaDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

function extractCompactVacancyCount(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || /^not stated/i.test(trimmed)) return null;
  const match = trimmed.match(/([\d,]+)\s*(?:\+|posts?|vacanc(?:y|ies))?/i);
  if (!match?.[1]) return null;
  const count = match[1];
  return `${count} Posts`;
}

function getLifecycleActionPhrase(status: string | null | undefined): string {
  switch (status) {
    case 'APPLICATION_OPEN':
      return 'Apply online & check fees, dates, syllabus';
    case 'ADMIT_CARD_OUT':
      return 'Download admit card & check exam date';
    case 'RESULT_DECLARED':
    case 'REVISED_RESULT':
      return 'Check result, cut off & official notice';
    case 'ANSWER_KEY_OUT':
      return 'Check answer key, objections & cut off';
    default:
      return 'Check exam date, admit card, cut off & notice';
  }
}

export function buildMetaDescription(
  rawSummary: string | null | undefined,
  context: MetaDescriptionContext,
): string {
  let clean = sanitizePublicSummary(rawSummary, context);

  const facts: string[] = [];
  const vacancyText = extractCompactVacancyCount(context.vacancySummary);
  if (vacancyText && !/\b\d[\d,]*\s*(?:\+|posts?|vacanc(?:y|ies))\b/i.test(clean)) {
    facts.push(vacancyText.replace('Posts', 'vacancies'));
  }
  const closeDate = formatMetaDate(context.applicationCloseAt);
  if (closeDate && !clean.includes(closeDate)) {
    facts.push(`Last date ${closeDate}`);
  }
  const keyDate = formatMetaDate(context.importantDate);
  if (keyDate && !clean.includes(keyDate)) {
    const label = context.importantDateLabel?.replace(/date/i, '').trim() || 'Exam';
    facts.push(`${label} ${keyDate}`);
  }

  const baseWithoutDot = clean.replace(/\.$/, '');
  if (facts.length > 0 && baseWithoutDot.length < 130) {
    const factTail = facts.join(', ');
    if (baseWithoutDot.length + factTail.length + 2 <= 155) {
      clean = `${baseWithoutDot}. ${factTail}.`;
    } else if (baseWithoutDot.length < 105) {
      clean = `${baseWithoutDot}. ${facts[0]}.`;
    }
  }

  if (clean.length < 110) {
    const action = getLifecycleActionPhrase(context.lifecycleStatus);
    const candidate = `${clean.replace(/\.$/, '')}. ${action}.`;
    if (candidate.length <= 155) {
      clean = candidate;
    }
  }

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
    title: 'SBI Specialist Cadre Officer Recruitment 2026-27 (Advt 31 — Closes 10 Dec)',
    summary:
      'State Bank of India (SBI) Specialist Cadre Officer recruitment under Advt CRPD/SCO/2026-27/31. Apply online through 10 Dec 2026 via the official SBI careers notice.',
  },
  'sbi-sco-2026-27-32': {
    title: 'SBI Specialist Cadre Officer Recruitment 2026-27 (Advt 32 — Closes 20 Dec)',
    summary:
      'State Bank of India (SBI) Specialist Cadre Officer recruitment under Advt CRPD/SCO/2026-27/32. Apply online through 20 Dec 2026 via the official SBI careers notice.',
  },
  'nta-cmat-reg-dec2026': {
    title: 'NTA CMAT 2026 Registration & Fee Dates',
    summary:
      'CMAT registration and fee payment window runs from 23 Nov to 20 Dec 2026 on the official National Testing Agency portal.',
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
  return (PUBLIC_WORKFLOW_TEXT.test(item.summary) || replacement) && replacement
    ? replacement
    : item.summary;
}

export type MetaTitleInput =
  | string
  | {
      title: string;
      vacancySummary?: string | null;
      lifecycleStatus?: string | null;
    };

function compressTitlePhrases(rawTitle: string): string {
  return rawTitle
    .replace(/\s+in\s+Combined Seniority Group Cadre\s*-\s*Panel Year/gi, '')
    .replace(/\bOfficers in (Grade [A-Z](?:\s*\([^)]+\))*)/gi, '$1')
    .replace(/\bCombined Graduate Level Examination\b/gi, 'CGL Exam')
    .replace(/\bCombined Higher Secondary Level Examination\b/gi, 'CHSL Exam')
    .replace(/\bNon-Technical Popular Categories Examination\b/gi, 'NTPC Exam')
    .replace(/\bCombined Civil Services Examination-/gi, 'Civil Services Exam-')
    .replace(/\bLimited Departmental Competitive Examination\b/gi, 'LDCE')
    .replace(/\bSpecialist Cadre Officer\b/gi, 'SCO')
    .replace(/\bPublic Service Commission\b/gi, 'PSC')
    .replace(/\bStaff Selection Commission\b/gi, 'SSC')
    .replace(/\bRecruitment Examination\b/gi, 'Exam')
    .replace(/\bEligibility Test\b/gi, 'TET')
    .replace(/\bExamination\b/gi, 'Exam')
    .replace(/\bRecruitment\b/gi, 'Jobs')
    .replace(/\(([^)]+)\)[^()]*\(([^)]+)\)/g, '($1) ($2)')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function buildOpportunityMetaTitle(input: MetaTitleInput) {
  const rawTitle = typeof input === 'string' ? input : input.title;
  const vacancySummary = typeof input === 'string' ? null : input.vacancySummary;
  const lifecycleStatus = typeof input === 'string' ? null : input.lifecycleStatus;
  const budget = 60 - ` - ${publicEnv.NEXT_PUBLIC_APP_NAME}`.length;

  const compactVacancy = extractCompactVacancyCount(vacancySummary);
  const tag = compactVacancy ?? (lifecycleStatus === 'APPLICATION_OPEN' ? 'Apply Online' : null);

  let base = rawTitle.trim();
  if (tag) {
    if (`${base}: ${tag}`.length <= budget) {
      return `${base}: ${tag}`;
    }
    const compressed = compressTitlePhrases(base);
    if (`${compressed}: ${tag}`.length <= budget) {
      return `${compressed}: ${tag}`;
    }
  }
  if (base.length <= budget) {
    return base;
  }

  base = compressTitlePhrases(base);
  if (base.length <= budget) {
    return base;
  }

  const year = base.match(/\b20\d{2}(?:[-–]\d{2})?\b/)?.[0];
  const ending = year ? ` ${year}` : '';
  const bodyWithoutYear = year
    ? base.replace(new RegExp(`\\s*[-–:,]?\\s*${year.replace(/[-–]/g, '[-–]')}\\b`, 'g'), '').trim()
    : base;
  const prefix = bodyWithoutYear.slice(0, budget - ending.length);
  const split = prefix.lastIndexOf(' ');
  const shortened = (split > 12 ? prefix.slice(0, split) : prefix)
    .replace(/\s*\([^)]*$/, '')
    .replace(/[\s,:;–-]+$/, '');
  return `${shortened}${ending}`.trim();
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

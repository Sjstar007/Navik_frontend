import { publicEnv } from './env';
import type { ConfidenceStatus, LifecycleStatus, OpportunityType } from '@/types/opportunity';

const IST_TIMEZONE = publicEnv.NEXT_PUBLIC_TIMEZONE || 'Asia/Kolkata';

export function formatIstDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatIstDateTime(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);

  return `${formatted} IST`;
}

export function formatFieldOrNotStated(value: string | null | undefined): string {
  if (!value || value.trim().length === 0) {
    return 'Not stated in the source';
  }
  return value.trim();
}

export function extractHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export interface StatusMeta {
  label: string;
  tone: 'open' | 'info' | 'warning' | 'danger' | 'neutral';
  symbol: string;
}

export function getLifecycleStatusMeta(status: LifecycleStatus): StatusMeta {
  switch (status) {
    case 'APPLICATION_OPEN':
      return { label: 'Application Open', tone: 'open', symbol: '●' };
    case 'ADMIT_CARD_OUT':
      return { label: 'Admit Card Out', tone: 'info', symbol: '◆' };
    case 'ANSWER_KEY_OUT':
      return { label: 'Answer Key Out', tone: 'info', symbol: '◆' };
    case 'RESULT_DECLARED':
      return { label: 'Result Declared', tone: 'open', symbol: '✓' };
    case 'REVISED_RESULT':
      return { label: 'Revised Result', tone: 'info', symbol: '↻' };
    case 'NOTIFIED':
      return { label: 'Notified', tone: 'info', symbol: 'i' };
    case 'EXPECTED':
    case 'TENTATIVE':
      return { label: 'Tentative', tone: 'warning', symbol: '~' };
    case 'POSTPONED':
      return { label: 'Postponed', tone: 'warning', symbol: '⏸' };
    case 'CANCELLED':
      return { label: 'Cancelled', tone: 'danger', symbol: '✕' };
    case 'APPLICATION_CLOSED':
      return { label: 'Closed', tone: 'neutral', symbol: '■' };
    case 'EXPIRED':
      return { label: 'Expired', tone: 'neutral', symbol: '■' };
    case 'NEEDS_REVIEW':
      return { label: 'Needs Review', tone: 'warning', symbol: '!' };
  }
}

export function getConfidenceMeta(
  confidence: ConfidenceStatus,
  isTentative: boolean,
): { label: string; tone: 'verified' | 'tentative' | 'review' } {
  if (isTentative || confidence === 'TENTATIVE') {
    return { label: 'Tentative (Subject to official confirmation)', tone: 'tentative' };
  }
  if (confidence === 'VERIFIED') {
    return { label: 'Confirmed against official source', tone: 'verified' };
  }
  if (confidence === 'PARTIALLY_VERIFIED') {
    return { label: 'Partially Verified', tone: 'review' };
  }
  if (confidence === 'WITHDRAWN') {
    return { label: 'Withdrawn / Cancelled by Authority', tone: 'review' };
  }
  return { label: 'Under Editorial Review', tone: 'review' };
}

export function getOpportunityTypeLabel(type: OpportunityType): string {
  const labels: Record<OpportunityType, string> = {
    JOB: 'Job / Recruitment',
    EXAM: 'Examination',
    ADMIT_CARD: 'Admit Card',
    ANSWER_KEY: 'Answer Key',
    RESULT: 'Result',
    SCHOLARSHIP: 'Scholarship',
    ADMISSION: 'Admission',
    COURSE: 'Course / Learning',
    SCHEME: 'Public Scheme',
    FELLOWSHIP: 'Fellowship',
    INTERNSHIP: 'Internship',
    APPRENTICESHIP: 'Apprenticeship',
  };
  return labels[type];
}

export function formatAuthorityDisplayName(auth: {
  name: string;
  shortName?: string | null;
}): string {
  const short = auth.shortName?.trim();
  if (!short || short.toLowerCase() === auth.name.trim().toLowerCase()) {
    return auth.name;
  }
  if (auth.name.toLowerCase().includes(`(${short.toLowerCase()})`)) {
    return auth.name;
  }
  return `${auth.name} (${short})`;
}

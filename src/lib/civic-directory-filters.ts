import type { LifecycleStatus, OpportunityType } from '@/types/opportunity';

export const types: Array<{ id: string; label: string; values: OpportunityType[] }> = [
  {
    id: 'recruitment',
    label: 'Exams & Recruitment',
    values: ['EXAM', 'JOB', 'APPRENTICESHIP', 'INTERNSHIP'],
  },
  { id: 'admit-cards', label: 'Admit Cards', values: ['ADMIT_CARD'] },
  { id: 'results', label: 'Results & Keys', values: ['RESULT', 'ANSWER_KEY'] },
  {
    id: 'welfare',
    label: 'Scholarships & Schemes',
    values: ['SCHOLARSHIP', 'SCHEME', 'FELLOWSHIP'],
  },
];

export const statuses: Array<[LifecycleStatus, string]> = [
  ['APPLICATION_OPEN', 'Application Open'],
  ['ADMIT_CARD_OUT', 'Admit Card Out'],
  ['NOTIFIED', 'Notified'],
  ['RESULT_DECLARED', 'Result Declared'],
  ['ANSWER_KEY_OUT', 'Answer Key Out'],
  ['APPLICATION_CLOSED', 'Application Closed'],
];

export interface DirectorySelection {
  category?: string;
  sub?: string;
  type?: string;
  status?: string;
  verified?: string;
}

export interface DirectoryFacet {
  categories: string[];
  subcategories: string[];
  status: LifecycleStatus;
  type: OpportunityType;
  verified: boolean;
}

export function matchesDirectorySelection(item: DirectoryFacet, filters: DirectorySelection) {
  const group = types.find(({ id }) => id === filters.type);
  return (
    (!filters.category || item.categories.includes(filters.category)) &&
    (!filters.sub || item.subcategories.includes(filters.sub)) &&
    (!filters.status || filters.status === item.status) &&
    (!filters.verified || item.verified) &&
    (!filters.type || (group ? group.values.includes(item.type) : item.type === filters.type))
  );
}

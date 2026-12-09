import type { OpportunityCardDto } from '@/types/opportunity';

export const civicCatalog = [
  {
    id: 'ssc',
    tab: 'SSC',
    scope: 'central',
    scopeLabel: 'Central Govt',
    title: 'Staff Selection & Central Clerical',
    match: (item: OpportunityCardDto) => item.authoritySlug === 'ssc' || item.category === 'ssc',
    sub: [
      ['graduate-level', 'Graduate Level', /\bcgl\b|combined graduate level/i],
      ['higher-secondary', '10+2 Clerical', /\bchsl\b|higher secondary/i],
      ['matric-mts', 'Matriculation & MTS', /\bmts\b|multi.tasking/i],
      ['junior-engineer', 'Junior Engineer', /\bje\b|junior engineer/i],
      ['stenographer', 'Stenographer', /stenograph/i],
    ],
  },
  {
    id: 'upsc',
    tab: 'UPSC',
    scope: 'national',
    scopeLabel: 'All India',
    title: 'Civil Services & Union Commissions',
    match: (item: OpportunityCardDto) => item.authoritySlug === 'upsc' || item.category === 'upsc',
    sub: [
      ['civil-services', 'Administrative Services', /civil services|\bcse\b/i],
      ['engineering-services', 'Engineering Services', /engineering services/i],
      ['medical-services', 'Medical Services', /medical services/i],
      ['forest-services', 'Forest & Geo', /forest service|geo.scientist/i],
      ['statistical', 'Statistical & Economic', /statistical|economic/i],
    ],
  },
  {
    id: 'banking',
    tab: 'Banking',
    scope: 'national',
    scopeLabel: 'All India',
    title: 'Banking, Finance & Insurance',
    match: (item: OpportunityCardDto) => item.category === 'banking',
    sub: [
      ['probationary-officers', 'Probationary Officers', /probationary officer|\bpo\b/i],
      ['clerical-cadre', 'Clerical Cadre', /clerk|clerical|customer service associate/i],
      ['regional-rural-banks', 'Regional Rural Banks', /regional rural bank|\brrb\b/i],
      ['regulatory-bodies', 'Regulatory Bodies', /reserve bank|\brbi\b|sebi|nabard|ifsca/i],
      ['public-insurance', 'Public Insurance', /insurance|\blic\b|\bniacl\b|\boicl\b|\bnicl\b/i],
    ],
  },
  {
    id: 'railways',
    tab: 'Railways',
    scope: 'national',
    scopeLabel: 'All India',
    title: 'Railways & Public Transport',
    match: (item: OpportunityCardDto) =>
      item.category === 'railways' || /railway recruitment/i.test(item.authorityName),
    sub: [
      ['non-technical', 'Non-Technical Popular', /non.technical popular|\bntpc\b/i],
      ['level-1-posts', 'Level-1 & Track', /level.1|group d|track/i],
      ['loco-technician', 'Loco & Technician', /loco pilot|technician/i],
      ['railway-protection', 'Protection Force', /protection force|\brpf\b/i],
      ['rail-apprentices', 'Apprenticeships', /apprentice/i],
    ],
  },
  {
    id: 'state-psc',
    tab: 'State PSC',
    scope: 'state',
    scopeLabel: 'State Govt',
    title: 'State Commissions & Subordinate Boards',
    match: (item: OpportunityCardDto) =>
      item.region !== 'All India' &&
      /public service commission|selection|recruitment|subordinate|police/i.test(
        item.authorityName,
      ),
    sub: [
      [
        'state-civil',
        'State Civil Services',
        /civil services|state service|subordinate service|combined competitive|\bpcs\b/i,
      ],
      ['subordinate-boards', 'Subordinate Boards', /board|subordinate|selection/i],
      ['state-police', 'State Police & SI', /police|constable|sub.inspector/i],
      ['revenue-patwari', 'Revenue & Patwari', /revenue|patwari/i],
      ['municipal-local', 'Municipal & Local', /municipal|panchayat/i],
    ],
  },
  {
    id: 'scholarships',
    tab: 'Teaching & Defence',
    scope: 'schemes',
    scopeLabel: 'Education & Welfare',
    title: 'Teaching, Defence & Scholarships',
    match: (item: OpportunityCardDto) =>
      ['SCHOLARSHIP', 'SCHEME', 'FELLOWSHIP'].includes(item.opportunityType) ||
      /teaching|defence|teacher|armed forces/i.test(`${item.category} ${item.title}`),
    sub: [
      ['school-teaching', 'School & College Teaching', /teacher|teaching|professor|lecturer/i],
      [
        'defence-forces',
        'Armed & Paramilitary',
        /defence|army|navy|air force|paramilitary|\bcapf\b/i,
      ],
      ['merit-scholarships', 'Merit Scholarships', /scholarship/i],
      ['research-fellowships', 'Research Fellowships', /fellowship/i],
      ['citizen-schemes', 'Public Welfare Schemes', /scheme/i],
    ],
  },
] satisfies Array<{
  id: string;
  tab: string;
  scope: string;
  scopeLabel: string;
  title: string;
  match: (item: OpportunityCardDto) => boolean;
  sub: Array<[string, string, RegExp]>;
}>;

export function civicSubcategoryMatches(item: OpportunityCardDto, pattern: RegExp) {
  return pattern.test(`${item.title} ${item.authorityName} ${item.opportunityType}`);
}

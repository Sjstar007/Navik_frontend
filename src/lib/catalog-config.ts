import type { AuthorityDto, OpportunityQueryParams } from '@/types/opportunity';

export interface HubDefinition {
  slug: string;
  href: string;
  title: string;
  shortTitle: string;
  description: string;
  defaultQuery: OpportunityQueryParams;
  featuredOnHome?: boolean;
}

export const PRIMARY_JOB_HUBS: HubDefinition[] = [
  {
    slug: 'ssc',
    href: '/jobs/ssc',
    title: 'SSC Recruitment & Exams',
    shortTitle: 'SSC',
    description:
      'Staff Selection Commission recruitment notices, CGL, CHSL, MTS, GD, and stage-wise updates with official ssc.gov.in links.',
    defaultQuery: { category: 'ssc' },
    featuredOnHome: true,
  },
  {
    slug: 'banking',
    href: '/jobs/banking',
    title: 'Banking Jobs (IBPS & SBI)',
    shortTitle: 'Banking',
    description:
      'Public-sector bank recruitment notices, IBPS PO/Clerk/RRB, and SBI recruitment schedules linked directly to official portals.',
    defaultQuery: { category: 'banking' },
    featuredOnHome: true,
  },
  {
    slug: 'railways',
    href: '/jobs/railways',
    title: 'Railways (RRB) Recruitment',
    shortTitle: 'Railways',
    description:
      'Railway Recruitment Board (RRB) notifications, NTPC, ALP, Technician, and Group D updates verified against official RRB portals.',
    defaultQuery: { category: 'railways' },
    featuredOnHome: true,
  },
  {
    slug: 'rajasthan',
    href: '/jobs/rajasthan',
    title: 'Rajasthan State Recruitment',
    shortTitle: 'Rajasthan',
    description:
      'RPSC and RSSB state government job notifications, exams, admit cards, and results for Rajasthan.',
    defaultQuery: { category: 'rajasthan', region: 'Rajasthan' },
    featuredOnHome: true,
  },
  {
    slug: 'haryana',
    href: '/jobs/haryana',
    title: 'Haryana State Recruitment',
    shortTitle: 'Haryana',
    description:
      'HSSC and HPSC state recruitment notifications, CET updates, and official result links for Haryana.',
    defaultQuery: { category: 'haryana', region: 'Haryana' },
    featuredOnHome: true,
  },
];

export const CATEGORY_HUBS: Record<string, HubDefinition> = {
  updates: {
    slug: 'updates',
    href: '/updates',
    title: 'Latest Verified Updates',
    shortTitle: 'Latest Updates',
    description:
      'Most recently verified recruitment notices, exam dates, admit cards, answer keys, and official results across India.',
    defaultQuery: { sort: 'updated' },
  },
  jobs: {
    slug: 'jobs',
    href: '/jobs',
    title: 'Government Jobs & Recruitment',
    shortTitle: 'Jobs',
    description:
      'Central and state government recruitment opportunities across SSC, Banking, Railways, Rajasthan, Haryana, and national bodies.',
    defaultQuery: { type: 'JOB' },
    featuredOnHome: true,
  },
  exams: {
    slug: 'exams',
    href: '/exams',
    title: 'Competitive Exams & Upcoming Schedules',
    shortTitle: 'Exams',
    description:
      'Competitive examination calendars, city intimation slips, and verified exam schedules ordered by upcoming deadlines.',
    defaultQuery: { type: 'EXAM', sort: 'deadline' },
    featuredOnHome: true,
  },
  'admit-cards': {
    slug: 'admit-cards',
    href: '/admit-cards',
    title: 'Admit Cards',
    shortTitle: 'Admit Cards',
    description:
      'Official admit card and hall ticket release notices with direct links to conducting authority portals.',
    defaultQuery: { type: 'ADMIT_CARD' },
    featuredOnHome: true,
  },
  'answer-keys': {
    slug: 'answer-keys',
    href: '/answer-keys',
    title: 'Answer Keys & Objections',
    shortTitle: 'Answer Keys',
    description:
      'Provisional and final answer key releases with verified objection-window deadlines.',
    defaultQuery: { type: 'ANSWER_KEY' },
  },
  results: {
    slug: 'results',
    href: '/results',
    title: 'Results & Cut-offs',
    shortTitle: 'Results',
    description:
      'Official result declarations, merit list notices, and revised results. Always check roll-number results only on official sites.',
    defaultQuery: { type: 'RESULT' },
    featuredOnHome: true,
  },
  scholarships: {
    slug: 'scholarships',
    href: '/scholarships',
    title: 'Scholarships & Fellowships',
    shortTitle: 'Scholarships',
    description:
      'Central and state scholarship portals, National Scholarship Portal (NSP) schemes, and fellowships.',
    defaultQuery: { type: 'SCHOLARSHIP' },
    featuredOnHome: true,
  },
  admissions: {
    slug: 'admissions',
    href: '/admissions',
    title: 'Admissions & Entrance Tests',
    shortTitle: 'Admissions',
    description:
      'Public university and national entrance admission announcements with official prospectus links.',
    defaultQuery: { type: 'ADMISSION' },
  },
  courses: {
    slug: 'courses',
    href: '/courses',
    title: 'Courses & Learning Programmes',
    shortTitle: 'Courses',
    description:
      'Government-backed learning programmes, SWAYAM courses, and skill-development certifications.',
    defaultQuery: { type: 'COURSE' },
  },
  schemes: {
    slug: 'schemes',
    href: '/schemes',
    title: 'Public Schemes & Apprenticeships',
    shortTitle: 'Schemes',
    description:
      'Public welfare, youth apprenticeship, and training schemes linked to official government portals.',
    defaultQuery: { type: 'SCHEME' },
    featuredOnHome: true,
  },
};

export const AUTHORITIES_CATALOG: AuthorityDto[] = [
  {
    slug: 'ssc',
    name: 'Staff Selection Commission',
    shortName: 'SSC',
    authorityType: 'Central Recruitment Commission',
    officialDomain: 'ssc.gov.in',
    officialUrl: 'https://ssc.gov.in/',
    region: 'All India',
    description:
      'Conducts recruitment examinations for Group B (non-gazetted) and Group C posts across central ministries and departments.',
  },
  {
    slug: 'ibps',
    name: 'Institute of Banking Personnel Selection',
    shortName: 'IBPS',
    authorityType: 'Banking Recruitment Agency',
    officialDomain: 'ibps.in',
    officialUrl: 'https://www.ibps.in/',
    region: 'All India',
    description:
      'Conducts common recruitment processes for Probationary Officers, Clerks, Specialist Officers, and Regional Rural Banks.',
  },
  {
    slug: 'sbi',
    name: 'State Bank of India (Careers)',
    shortName: 'SBI',
    authorityType: 'Public Sector Bank',
    officialDomain: 'sbi.co.in',
    officialUrl: 'https://sbi.co.in/web/careers',
    region: 'All India',
    description:
      'Official recruitment portal for SBI Probationary Officers, Junior Associates (Clerks), and Specialist Cadre Officers.',
  },
  {
    slug: 'rrb',
    name: 'Railway Recruitment Boards',
    shortName: 'RRB',
    authorityType: 'Central Ministry Board',
    officialDomain: 'rrbcdg.gov.in',
    officialUrl: 'https://www.rrbcdg.gov.in/',
    region: 'All India',
    description:
      'Official recruitment boards for Indian Railways technical, non-technical popular categories (NTPC), and Level-1 posts.',
  },
  {
    slug: 'rpsc',
    name: 'Rajasthan Public Service Commission',
    shortName: 'RPSC',
    authorityType: 'State Public Service Commission',
    officialDomain: 'rpsc.rajasthan.gov.in',
    officialUrl: 'https://rpsc.rajasthan.gov.in/',
    region: 'Rajasthan',
    description:
      'Constitutional body conducting state civil services (RAS) and gazetted recruitment examinations in Rajasthan.',
  },
  {
    slug: 'hssc',
    name: 'Haryana Staff Selection Commission',
    shortName: 'HSSC',
    authorityType: 'State Recruitment Commission',
    officialDomain: 'hssc.gov.in',
    officialUrl: 'https://hssc.gov.in/',
    region: 'Haryana',
    description:
      'Conducts Common Eligibility Test (CET) and Group C/D recruitment across Haryana state departments.',
  },
  {
    slug: 'nsp',
    name: 'National Scholarship Portal',
    shortName: 'NSP',
    authorityType: 'Government Scholarship Portal',
    officialDomain: 'scholarships.gov.in',
    officialUrl: 'https://scholarships.gov.in/',
    region: 'All India',
    description:
      'Central portal hosting central sector, UGC/AICTE, and state scholarship schemes for students.',
  },
  {
    slug: 'swayam',
    name: 'SWAYAM National Learning Platform',
    shortName: 'SWAYAM',
    authorityType: 'Ministry of Education Initiative',
    officialDomain: 'swayam.gov.in',
    officialUrl: 'https://swayam.gov.in/',
    region: 'All India',
    description:
      'Official online learning portal offering free credit-transfer and skill courses from IITs, IIMs, and central universities.',
  },
];

export interface GuideItem {
  slug: string;
  title: string;
  category: string;
  summary: string;
  updatedAt: string;
  steps: string[];
  officialReferenceLabel: string;
  officialReferenceUrl: string;
}

export const PREPARATION_GUIDES: GuideItem[] = [
  {
    slug: 'how-to-read-an-official-notification',
    title: 'How to Verify & Read an Official Recruitment Notification',
    category: 'Verification Guide',
    summary:
      'A practical checklist to confirm notice numbers, crucial cut-off dates, eligibility clauses, and official domain authenticity before applying.',
    updatedAt: '2026-12-01T00:00:00.000Z',
    steps: [
      'Confirm the website domain ends in an authentic authority domain (such as .gov.in, .nic.in, ibps.in, or sbi.co.in).',
      'Match the Advertisement / Notice Number and issue date on the official PDF header.',
      'Check the crucial date for educational qualification and age cut-off separately from the application deadline.',
      'Look for any subsequent corrigendum or addendum notices issued after the original advertisement.',
      'Never share your registration password, roll number, or identity documents on unofficial portals.',
    ],
    officialReferenceLabel: 'India.gov.in Official Directory',
    officialReferenceUrl: 'https://www.india.gov.in/',
  },
  {
    slug: 'ssc-otr-and-exam-stages-overview',
    title: 'SSC Portal Transition & Exam Stages Roadmap',
    category: 'SSC',
    summary:
      'Understand One-Time Registration (OTR) on ssc.gov.in and the typical lifecycle from notification to final result.',
    updatedAt: '2026-11-24T00:00:00.000Z',
    steps: [
      'Complete One-Time Registration (OTR) only on the official portal ssc.gov.in.',
      'Keep scanned photograph and signature specifications aligned with the active notice instructions.',
      'Track stage updates in order: Notification → Correction Window → City Intimation → Admit Card → Answer Key → Result.',
      'Submit answer-key representations only through the official candidate login within the stipulated fee/time window.',
    ],
    officialReferenceLabel: 'SSC Official Portal (ssc.gov.in)',
    officialReferenceUrl: 'https://ssc.gov.in/',
  },
];

export const EXTRA_STATE_HUBS: HubDefinition[] = [
  {
    slug: 'bihar',
    href: '/jobs/bihar',
    title: 'Bihar State Recruitment',
    shortTitle: 'Bihar',
    description: 'BPSC, BSSC, CSBC, BPSSC, and BTSC state recruitment notices and exams for Bihar.',
    defaultQuery: { region: 'Bihar' },
  },
  {
    slug: 'uttar-pradesh',
    href: '/jobs/uttar-pradesh',
    title: 'Uttar Pradesh State Recruitment',
    shortTitle: 'Uttar Pradesh',
    description:
      'UPPSC, UPSSSC, UPMSP, and UP scholarship/recruitment opportunities for Uttar Pradesh.',
    defaultQuery: { region: 'Uttar Pradesh' },
  },
  {
    slug: 'maharashtra',
    href: '/jobs/maharashtra',
    title: 'Maharashtra State Recruitment & CETs',
    shortTitle: 'Maharashtra',
    description: 'MPSC, State CET Cell, and Maharashtra board examinations and notifications.',
    defaultQuery: { region: 'Maharashtra' },
  },
  {
    slug: 'madhya-pradesh',
    href: '/jobs/madhya-pradesh',
    title: 'Madhya Pradesh State Recruitment & Schemes',
    shortTitle: 'Madhya Pradesh',
    description: 'MPPSC, MPESB, and Madhya Pradesh state public opportunities and welfare schemes.',
    defaultQuery: { region: 'Madhya Pradesh' },
  },
];

export const ALL_JOB_HUBS: HubDefinition[] = [...PRIMARY_JOB_HUBS, ...EXTRA_STATE_HUBS];

export const QUALIFICATION_OPTIONS = [
  '10th Pass',
  '12th Pass',
  'Graduate',
  'Post Graduate',
  'ITI / Diploma',
] as const;

export const REGION_OPTIONS = [
  'All India',
  'Bihar',
  'Haryana',
  'Madhya Pradesh',
  'Maharashtra',
  'Rajasthan',
  'Uttar Pradesh',
] as const;

export const EXAM_DETAIL_HUBS: Record<
  string,
  { title: string; query: string; description: string }
> = {
  'ssc-cgl': {
    title: 'SSC Combined Graduate Level (CGL) Hub',
    query: 'SSC CGL',
    description:
      'Notifications, admit cards, answer keys, and official result updates related to SSC CGL.',
  },
  'ibps-po': {
    title: 'IBPS Probationary Officers (CRP PO/MT) Hub',
    query: 'IBPS PO',
    description:
      'Recruitment notifications, call letters, and exam-stage announcements for IBPS PO.',
  },
  'rrb-ntpc': {
    title: 'RRB NTPC Examination Hub',
    query: 'RRB NTPC',
    description:
      'Railway Recruitment Board NTPC notices, city slips, admit cards, and result updates.',
  },
  'rpsc-ras': {
    title: 'RPSC State & Subordinate Services (RAS) Hub',
    query: 'RAS',
    description:
      'Rajasthan Public Service Commission RAS examination schedules and official updates.',
  },
  'hssc-cet': {
    title: 'Haryana Common Eligibility Test (CET) Hub',
    query: 'HSSC CET',
    description: 'Haryana Staff Selection Commission CET notices and result updates.',
  },
};

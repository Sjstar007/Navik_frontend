import type { HomeSummaryDto, OpportunityCardDto } from '@/types/opportunity';

export type ExamCategoryId =
  'all' | 'psc-central' | 'entrance-board' | 'police' | 'teaching-health';

export function matchesRegionFilter(examRegion: string, selectedRegion: string): boolean {
  if (selectedRegion === 'All States') return true;
  const normalizedExam = examRegion.trim().toLowerCase();
  const normalizedSelected = selectedRegion.trim().toLowerCase();
  return normalizedExam === normalizedSelected;
}

export function classifyExamCategory(item: OpportunityCardDto): Exclude<ExamCategoryId, 'all'> {
  const haystack =
    `${item.title} ${item.authorityName} ${item.authoritySlug} ${item.category}`.toLowerCase();

  if (
    haystack.includes('police') ||
    haystack.includes('constable') ||
    haystack.includes('sub-inspector') ||
    haystack.includes('sub inspector') ||
    haystack.includes('platoon') ||
    haystack.includes('csbc') ||
    haystack.includes('bpssc')
  ) {
    return 'police';
  }

  if (
    haystack.includes('lecturer') ||
    haystack.includes('teacher') ||
    haystack.includes('professor') ||
    haystack.includes('nurse') ||
    haystack.includes('btsc') ||
    haystack.includes('htet') ||
    /\b(?:c|h|s)?tet\b/.test(haystack)
  ) {
    return 'teaching-health';
  }

  if (
    /\b(?:upsc|ssc|[a-z]*psc)\b|public service commission|staff selection commission/.test(haystack)
  ) {
    return 'psc-central';
  }

  if (
    haystack.includes('cet') ||
    haystack.includes('bcece') ||
    haystack.includes('board') ||
    haystack.includes('hsc') ||
    haystack.includes('d.el.ed') ||
    haystack.includes('entrance') ||
    haystack.includes('nta')
  ) {
    return 'entrance-board';
  }

  return 'psc-central';
}

export function filterHomeInventory(
  items: OpportunityCardDto[],
  category: ExamCategoryId,
  region: string,
) {
  const categoryCounts: HomeSummaryDto['categoryCounts'] = {
    all: 0,
    'psc-central': 0,
    'entrance-board': 0,
    police: 0,
    'teaching-health': 0,
  };
  const regionCounts = new Map<string, number>();
  const matchingItems: OpportunityCardDto[] = [];

  for (const item of items) {
    const itemCategory = classifyExamCategory(item);
    const matchesRegion = matchesRegionFilter(item.region, region);
    if (matchesRegion) {
      categoryCounts.all += 1;
      categoryCounts[itemCategory] += 1;
    }
    if (category === 'all' || itemCategory === category) {
      const name = item.region.trim();
      regionCounts.set(name, (regionCounts.get(name) ?? 0) + 1);
      if (matchesRegion) matchingItems.push(item);
    }
  }

  return {
    matchingItems,
    summary: {
      totalPublished: items.length,
      examsOnlyTotal: items.length,
      latestUpdatedAt: items[0]?.updatedAt ?? null,
      categoryCounts,
      regionCounts: Array.from(regionCounts, ([name, count]) => ({ name, count })),
    },
  };
}

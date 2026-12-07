'use client';

import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarCheck2,
  Compass,
  GraduationCap,
  Landmark,
  ReceiptIndianRupee,
  Search,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatIstDate, getOpportunityTypeLabel } from '@/lib/formatters';
import type { HomeSummaryDto, OpportunityCardDto } from '@/types/opportunity';

export type ExamCategoryId =
  'all' | 'psc-central' | 'entrance-board' | 'police' | 'teaching-health';

interface CategoryDefinition {
  id: ExamCategoryId;
  label: string;
  shortLabel: string;
}

const EXAM_CATEGORIES: CategoryDefinition[] = [
  { id: 'all', label: 'All Exams', shortLabel: 'All Exams' },
  { id: 'psc-central', label: 'Civil Services & Central', shortLabel: 'PSC & Central' },
  { id: 'entrance-board', label: 'Entrance & Boards', shortLabel: 'Entrance & Boards' },
  { id: 'police', label: 'Police & Recruitment', shortLabel: 'Police & SI' },
  { id: 'teaching-health', label: 'Teaching & Technical', shortLabel: 'Teaching & Medical' },
];

const PINNED_REGIONS = [
  'All India',
  'Bihar',
  'Rajasthan',
  'Maharashtra',
  'Uttar Pradesh',
  'Haryana',
  'Madhya Pradesh',
] as const;

function matchesRegionFilter(examRegion: string, selectedRegion: string): boolean {
  if (selectedRegion === 'All States') return true;
  const normalizedExam = examRegion.trim().toLowerCase();
  const normalizedSelected = selectedRegion.trim().toLowerCase();
  if (normalizedSelected === 'all india') {
    return normalizedExam === 'all india' || normalizedExam.includes('central');
  }
  return normalizedExam === normalizedSelected || normalizedExam.includes(normalizedSelected);
}

function classifyExamCategory(item: OpportunityCardDto): Exclude<ExamCategoryId, 'all'> {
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
    haystack.includes('tet')
  ) {
    return 'teaching-health';
  }

  if (
    haystack.includes('cet') ||
    haystack.includes('bcece') ||
    haystack.includes('board') ||
    haystack.includes('hsc') ||
    haystack.includes('d.el.ed') ||
    haystack.includes('entrance') ||
    haystack.includes('nta') ||
    item.opportunityType === 'EXAM'
  ) {
    return 'entrance-board';
  }

  return 'psc-central';
}

function getAuthorityMonogram(item: OpportunityCardDto): string {
  const slug = item.authoritySlug.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (slug.length >= 2 && slug.length <= 6) {
    return slug;
  }
  const parenMatch = item.authorityName.match(/\(([A-Z0-9-]{2,8})\)/);
  if (parenMatch?.[1]) {
    return parenMatch[1];
  }
  const words = item.authorityName
    .split(/[\s,]+/)
    .filter((w) => w.length > 2 && !['and', 'the', 'for', 'of'].includes(w.toLowerCase()));
  return (
    words
      .slice(0, 4)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'EXAM'
  );
}

function renderHeroTileIcon(id: ExamCategoryId) {
  const baseClass = 'h-5 w-5';
  switch (id) {
    case 'psc-central':
      return <Landmark className={`${baseClass} text-ink`} aria-hidden="true" />;
    case 'entrance-board':
      return <BookOpen className={`${baseClass} text-teal-800`} aria-hidden="true" />;
    case 'police':
      return <Shield className={`${baseClass} text-ember-text`} aria-hidden="true" />;
    case 'teaching-health':
      return <GraduationCap className={`${baseClass} text-amber-800`} aria-hidden="true" />;
    default:
      return <Compass className={`${baseClass} text-ink`} aria-hidden="true" />;
  }
}

function buildHomeFilterHref(params: { category?: ExamCategoryId; region?: string }): string {
  const sp = new URLSearchParams();
  if (params.category && params.category !== 'all') {
    sp.set('category', params.category);
  }
  if (params.region && params.region !== 'All States') {
    sp.set('region', params.region);
  }
  const qs = sp.toString();
  return qs ? `/?${qs}#select-exam` : '/#select-exam';
}

interface HomeExamExperienceProps {
  exams: OpportunityCardDto[];
  summary?: HomeSummaryDto | null;
  activeCategory?: ExamCategoryId;
  activeRegion?: string;
  totalMatchingCount?: number;
  totalExamsCount?: number;
  authoritiesCount: number;
  searchSlot?: ReactNode;
  bannerSlot?: ReactNode;
  paginationSlot?: ReactNode;
}

export function HomeExamExperience({
  exams,
  summary,
  activeCategory = 'all',
  activeRegion = 'All States',
  totalMatchingCount,
  totalExamsCount,
  authoritiesCount,
  searchSlot,
  bannerSlot,
  paginationSlot,
}: HomeExamExperienceProps) {
  const [selectedCategory, setSelectedCategory] = useState<ExamCategoryId>(activeCategory);
  const [selectedRegion, setSelectedRegion] = useState<string>(activeRegion);
  const [filterText, setFilterText] = useState<string>('');

  useEffect(() => {
    setSelectedCategory(activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    setSelectedRegion(activeRegion);
  }, [activeRegion]);

  const resolvedTotalExams = totalExamsCount ?? summary?.examsOnlyTotal ?? exams.length;

  const categoryCounts = useMemo(() => {
    if (summary?.categoryCounts) {
      return summary.categoryCounts;
    }
    const counts: Record<ExamCategoryId, number> = {
      all: exams.length,
      'psc-central': 0,
      'entrance-board': 0,
      police: 0,
      'teaching-health': 0,
    };
    for (const exam of exams) {
      const cat = classifyExamCategory(exam);
      counts[cat] += 1;
    }
    return counts;
  }, [exams, summary]);

  const regionChips = useMemo(() => {
    const counts = new Map<string, number>();
    for (const pinned of PINNED_REGIONS) {
      counts.set(pinned, 0);
    }

    if (summary?.regionCounts && summary.regionCounts.length > 0) {
      for (const entry of summary.regionCounts) {
        const reg = entry.name.trim();
        if (!reg) continue;
        let matchedPinned = false;
        for (const pinned of PINNED_REGIONS) {
          if (matchesRegionFilter(reg, pinned)) {
            counts.set(pinned, (counts.get(pinned) ?? 0) + entry.count);
            matchedPinned = true;
            break;
          }
        }
        if (!matchedPinned) {
          counts.set(reg, (counts.get(reg) ?? 0) + entry.count);
        }
      }
    } else {
      for (const exam of exams) {
        const reg = exam.region.trim();
        if (!reg) continue;
        let matchedPinned = false;
        for (const pinned of PINNED_REGIONS) {
          if (matchesRegionFilter(reg, pinned)) {
            counts.set(pinned, (counts.get(pinned) ?? 0) + 1);
            matchedPinned = true;
            break;
          }
        }
        if (!matchedPinned) {
          counts.set(reg, (counts.get(reg) ?? 0) + 1);
        }
      }
    }

    const extraTopStates = Array.from(counts.entries())
      .filter(
        ([name, count]) =>
          !PINNED_REGIONS.includes(name as (typeof PINNED_REGIONS)[number]) && count >= 4,
      )
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 6)
      .map(([name]) => name);

    return [
      { label: 'All States', value: 'All States', count: resolvedTotalExams },
      ...[...PINNED_REGIONS, ...extraTopStates].map((name) => ({
        label: name,
        value: name,
        count: counts.get(name) ?? 0,
      })),
    ];
  }, [exams, resolvedTotalExams, summary]);

  // Apply instant client-side filter for current page cards & offline sample preview
  const isServerFiltered = Boolean(summary);
  const filteredExams = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    return exams.filter((exam) => {
      if (
        !isServerFiltered &&
        selectedCategory !== 'all' &&
        classifyExamCategory(exam) !== selectedCategory
      ) {
        return false;
      }
      if (!isServerFiltered && !matchesRegionFilter(exam.region, selectedRegion)) {
        return false;
      }
      if (query) {
        const text =
          `${exam.title} ${exam.authorityName} ${exam.region} ${exam.category} ${exam.qualification ?? ''}`.toLowerCase();
        if (!text.includes(query)) return false;
      }
      return true;
    });
  }, [exams, filterText, isServerFiltered, selectedCategory, selectedRegion]);

  const totalMatching = filterText.trim()
    ? filteredExams.length
    : (totalMatchingCount ?? filteredExams.length);

  return (
    <div className="space-y-14">
      <section className="border-b border-hairline pb-10 pt-2">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.85fr] lg:items-center">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-ember/25 bg-[#FDECE4] px-3 py-1 text-xs font-semibold text-ink">
              <span className="h-2 w-2 rounded-full bg-ember" aria-hidden="true" />
              <span>Independent Exam Information Platform</span>
            </p>

            <h1
              id="main-heading"
              tabIndex={-1}
              className="mt-4 max-w-2xl text-3xl font-bold leading-[1.13] tracking-[-0.03em] text-ink sm:text-[2.5rem]"
            >
              Sarkari Jobs, Government Exams &amp; Results —{' '}
              <span className="text-ember-text">Verified from Official Notices</span>
            </h1>

            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              Search Indian competitive, state PSC, recruitment, entrance, and board exams to view
              official fees, age limits, eligibility, dates in IST, and traceable official notices.
            </p>

            {searchSlot ? <div className="mt-6 max-w-2xl">{searchSlot}</div> : null}
          </div>

          <ul
            aria-label="Exam directory verification highlights"
            className="space-y-4 rounded-2xl border border-hairline bg-card p-6 shadow-[0_10px_28px_rgba(31,27,22,0.04)]"
          >
            <li className="flex items-start gap-3.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-hairline bg-subtle text-ember">
                <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">
                  <span className="tabular-nums font-bold">{resolvedTotalExams}</span> verified
                  exams listed
                </p>
                <p className="text-xs text-ink-secondary">
                  Synced directly from AvsarPath official notice records
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-hairline bg-subtle text-ink">
                <ReceiptIndianRupee className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Fee, eligibility &amp; dates</p>
                <p className="text-xs text-ink-secondary">
                  Category fees, vacancies, age rules &amp; IST schedule
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-hairline bg-subtle text-ink">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">
                  <span className="tabular-nums font-bold">{authoritiesCount}</span> conducting
                  authorities
                </p>
                <p className="text-xs text-ink-secondary">
                  Every exam links out strictly to its official portal
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-teal-700/20 bg-teal-50/70 text-teal-800">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Machine &amp; human verified</p>
                <p className="text-xs text-ink-secondary">
                  Missing fields clearly marked rather than guessed
                </p>
              </div>
            </li>
          </ul>
        </div>

        {/* Bottom-of-Hero 5-Tile Quick Category Bar */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {EXAM_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <Link
                key={cat.id}
                href={buildHomeFilterHref({ category: cat.id, region: 'All States' })}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setSelectedRegion('All States');
                }}
                className={`group flex flex-col items-center justify-center gap-2.5 rounded-2xl border px-4 py-4 text-center transition-all duration-150 ${
                  isSelected
                    ? 'border-ember bg-card shadow-[0_8px_22px_rgba(232,98,44,0.12)]'
                    : 'border-hairline bg-card hover:border-ember/45 hover:shadow-[0_8px_22px_rgba(31,27,22,0.05)]'
                }`}
              >
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                    cat.id === 'police'
                      ? 'bg-[#FDECE4]'
                      : cat.id === 'entrance-board'
                        ? 'bg-teal-50'
                        : cat.id === 'teaching-health'
                          ? 'bg-amber-50'
                          : 'bg-raised'
                  }`}
                >
                  {renderHeroTileIcon(cat.id)}
                </span>
                <div>
                  <span className="block text-xs font-semibold text-ink sm:text-sm">
                    {cat.shortLabel}
                  </span>
                  <span className="tabular-nums mt-0.5 block text-[11px] text-ink-muted">
                    {categoryCounts[cat.id]} exams
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {bannerSlot}

      <section id="select-exam" aria-labelledby="select-exam-heading" className="space-y-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="select-exam-heading"
            className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            Select Your Exam
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
            Choose an exam category or state below, or filter by keyword to inspect full fee
            details, eligibility, age limits, dates in IST, and official portal links.
          </p>
        </div>

        {/* Crawlable Category Tabs Bar */}
        <div className="border-b border-hairline">
          <div
            role="tablist"
            aria-label="Exam categories"
            className="-mb-px flex items-center gap-2 overflow-x-auto sm:justify-center sm:gap-6"
          >
            {EXAM_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <Link
                  key={cat.id}
                  href={buildHomeFilterHref({ category: cat.id, region: selectedRegion })}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-2 py-3 text-sm transition-colors ${
                    isActive
                      ? 'border-ember font-semibold text-ink'
                      : 'border-transparent font-medium text-ink-secondary hover:border-control hover:text-ink'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`tabular-nums rounded-full px-2 py-0.5 text-[11px] ${
                      isActive ? 'bg-[#FDECE4] text-ink' : 'bg-subtle text-ink-muted'
                    }`}
                  >
                    {categoryCounts[cat.id]}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Crawlable State Filter Pills + Live Instant Exam Search */}
        <div className="flex flex-col gap-3 rounded-2xl border border-hairline bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter by state"
          >
            {regionChips.map((chip) => {
              const active = selectedRegion === chip.value;
              return (
                <Link
                  key={chip.value}
                  href={buildHomeFilterHref({ category: selectedCategory, region: chip.value })}
                  aria-pressed={active}
                  onClick={() => setSelectedRegion(chip.value)}
                  className={`inline-flex min-h-8 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors ${
                    active
                      ? 'border-ember bg-[#FDECE4] font-semibold text-ink'
                      : 'border-hairline bg-subtle text-ink-secondary hover:border-control hover:text-ink'
                  }`}
                >
                  <span>{chip.label}</span>
                  <span className="tabular-nums text-[10px] text-ink-muted">({chip.count})</span>
                </Link>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <label htmlFor="select-exam-filter" className="visually-hidden">
              Filter exams by title or authority
            </label>
            <input
              id="select-exam-filter"
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter visible exam list..."
              className="min-h-9 w-full rounded-lg border border-control bg-subtle pr-3 pl-8 text-xs text-ink placeholder:text-ink-muted focus:border-ember focus:bg-card"
            />
          </div>
        </div>

        {/* Result Count Status */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
          <p role="status" aria-live="polite" className="tabular-nums">
            Showing <strong className="text-ink">{filteredExams.length}</strong> of{' '}
            <strong className="text-ink">{totalMatching}</strong>{' '}
            {totalMatching === 1 ? 'exam' : 'exams'}
            {selectedCategory !== 'all'
              ? ` in ${EXAM_CATEGORIES.find((c) => c.id === selectedCategory)?.label}`
              : ''}
            {selectedRegion !== 'All States' ? ` · ${selectedRegion}` : ''}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/exams"
              className="font-semibold text-ink hover:text-ember-text hover:underline"
            >
              Browse exam schedules &rarr;
            </Link>
            <Link
              href="/updates"
              className="font-semibold text-ink hover:text-ember-text hover:underline"
            >
              All {summary?.totalPublished ?? resolvedTotalExams} verified notices &rarr;
            </Link>
            <Link href="/search" className="font-semibold text-ember-text hover:underline">
              Advanced search &rarr;
            </Link>
          </div>
        </div>

        {/* Exam Selection Cards Grid */}
        {filteredExams.length > 0 ? (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredExams.map((exam) => {
                const keyDate = formatIstDate(exam.importantDate ?? exam.applicationCloseAt);
                const monogram = getAuthorityMonogram(exam);
                return (
                  <li key={exam.id}>
                    <Link
                      href={`/opportunities/${exam.slug}`}
                      className="group flex h-full flex-col justify-between rounded-2xl border border-hairline bg-card p-5 transition-all duration-150 hover:border-ember/50 hover:shadow-[0_10px_28px_rgba(31,27,22,0.06)]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-xl border border-hairline bg-raised px-2 text-[11px] font-bold tracking-wide text-ink">
                            {monogram}
                          </span>
                          <StatusBadge status={exam.lifecycleStatus} />
                        </div>

                        <h3 className="mt-3.5 line-clamp-2 text-base font-semibold leading-snug text-ink transition-colors group-hover:text-ember-text">
                          {exam.title}
                        </h3>

                        <p className="mt-1.5 text-xs font-medium text-ink-secondary">
                          {exam.authorityName} &middot; {exam.region}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 text-xs">
                        <span className="tabular-nums text-ink-muted">
                          {keyDate
                            ? `${exam.importantDateLabel ?? 'Key date'}: ${keyDate}`
                            : getOpportunityTypeLabel(exam.opportunityType)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-ember-text">
                          <span>Details</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {!filterText.trim() ? paginationSlot : null}
          </>
        ) : (
          <div className="rounded-2xl border border-hairline bg-card p-8 text-center">
            <p className="text-base font-semibold text-ink">No matching exams found on this page</p>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-ink-secondary">
              Search across all {resolvedTotalExams} exams or reset your filters.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {filterText.trim() ? (
                <Link
                  href={`/search?q=${encodeURIComponent(filterText.trim())}`}
                  className="inline-flex min-h-10 items-center rounded-xl bg-ember px-4 text-xs font-semibold text-ink hover:bg-ember-hover"
                >
                  Search all {resolvedTotalExams} exams for &ldquo;{filterText.trim()}&rdquo;
                </Link>
              ) : null}
              <Link
                href="/#select-exam"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedRegion('All States');
                  setFilterText('');
                }}
                className="inline-flex min-h-10 items-center rounded-xl border border-control bg-card px-4 text-xs font-semibold text-ink hover:bg-subtle"
              >
                Reset Exam Filters
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

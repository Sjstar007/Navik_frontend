'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SlidersHorizontal, X } from 'lucide-react';
import {
  ALL_JOB_HUBS,
  AUTHORITIES_CATALOG,
  QUALIFICATION_OPTIONS,
  REGION_OPTIONS,
} from '@/lib/catalog-config';
import type {
  AuthorityDto,
  LifecycleStatus,
  OpportunityQueryParams,
  OpportunitySortOption,
  OpportunityType,
} from '@/types/opportunity';

interface FilterPanelProps {
  basePath: string;
  currentQuery: OpportunityQueryParams;
  lockedCategory?: string;
  lockedType?: OpportunityType;
  authorityOptions?: AuthorityDto[];
  regionOptions?: string[];
}

const OPPORTUNITY_TYPES: { value: OpportunityType; label: string }[] = [
  { value: 'JOB', label: 'Job / Recruitment' },
  { value: 'EXAM', label: 'Examination' },
  { value: 'ADMIT_CARD', label: 'Admit Card' },
  { value: 'ANSWER_KEY', label: 'Answer Key' },
  { value: 'RESULT', label: 'Result' },
  { value: 'SCHOLARSHIP', label: 'Scholarship' },
  { value: 'ADMISSION', label: 'Admission' },
  { value: 'COURSE', label: 'Course' },
  { value: 'SCHEME', label: 'Scheme' },
];

const LIFECYCLE_STATUSES: { value: LifecycleStatus; label: string }[] = [
  { value: 'APPLICATION_OPEN', label: 'Application Open' },
  { value: 'NOTIFIED', label: 'Notified' },
  { value: 'ADMIT_CARD_OUT', label: 'Admit Card Out' },
  { value: 'ANSWER_KEY_OUT', label: 'Answer Key Out' },
  { value: 'RESULT_DECLARED', label: 'Result Declared' },
  { value: 'POSTPONED', label: 'Postponed' },
  { value: 'APPLICATION_CLOSED', label: 'Closed' },
];

const SORT_OPTIONS: { value: OpportunitySortOption; label: string }[] = [
  { value: 'updated', label: 'Recently Updated' },
  { value: 'deadline', label: 'Upcoming Deadline' },
  { value: 'published', label: 'Publication Date' },
];

function FilterFormFields({
  basePath,
  currentQuery,
  lockedCategory,
  lockedType,
  authorityOptions = AUTHORITIES_CATALOG,
  regionOptions = [...REGION_OPTIONS],
  idPrefix,
  onSubmitClose,
}: FilterPanelProps & { idPrefix: string; onSubmitClose?: () => void }) {
  return (
    <form
      key={JSON.stringify(currentQuery)}
      action={basePath}
      method="GET"
      onSubmit={onSubmitClose}
      className="space-y-4"
    >
      {currentQuery.q ? <input type="hidden" name="q" value={currentQuery.q} /> : null}

      <div>
        <label
          htmlFor={`${idPrefix}-sort`}
          className="block text-[11px] font-semibold uppercase tracking-wide text-ink-secondary"
        >
          Sort by
        </label>
        <select
          id={`${idPrefix}-sort`}
          name="sort"
          defaultValue={currentQuery.sort ?? 'updated'}
          className="mt-1.5 min-h-10 w-full rounded-lg border border-control bg-card px-3 text-sm text-ink"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {!lockedCategory ? (
        <div>
          <label
            htmlFor={`${idPrefix}-category`}
            className="block text-[11px] font-semibold uppercase tracking-wide text-ink-secondary"
          >
            Category
          </label>
          <select
            id={`${idPrefix}-category`}
            name="category"
            defaultValue={currentQuery.category ?? ''}
            className="mt-1.5 min-h-10 w-full rounded-lg border border-control bg-card px-3 text-sm text-ink"
          >
            <option value="">All Categories</option>
            {ALL_JOB_HUBS.map((hub) => (
              <option key={hub.slug} value={hub.slug}>
                {hub.shortTitle}
              </option>
            ))}
            <option value="scholarships">Scholarships</option>
            <option value="schemes">Schemes</option>
            <option value="exams">Exams</option>
          </select>
        </div>
      ) : null}

      <div>
        <label
          htmlFor={`${idPrefix}-authority`}
          className="block text-[11px] font-semibold uppercase tracking-wide text-ink-secondary"
        >
          Authority
        </label>
        <select
          id={`${idPrefix}-authority`}
          name="authority"
          defaultValue={currentQuery.authority ?? ''}
          className="mt-1.5 min-h-10 w-full rounded-lg border border-control bg-card px-3 text-sm text-ink"
        >
          <option value="">All Authorities ({authorityOptions.length})</option>
          {authorityOptions.map((auth) => (
            <option key={auth.slug} value={auth.slug}>
              {auth.shortName && auth.shortName.toLowerCase() !== auth.name.toLowerCase()
                ? `${auth.shortName} — ${auth.name}`
                : auth.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-region`}
          className="block text-[11px] font-semibold uppercase tracking-wide text-ink-secondary"
        >
          State / Region
        </label>
        <select
          id={`${idPrefix}-region`}
          name="region"
          defaultValue={currentQuery.region ?? ''}
          className="mt-1.5 min-h-10 w-full rounded-lg border border-control bg-card px-3 text-sm text-ink"
        >
          <option value="">All Regions ({regionOptions.length})</option>
          {regionOptions.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
      </div>

      {!lockedType ? (
        <div>
          <label
            htmlFor={`${idPrefix}-type`}
            className="block text-[11px] font-semibold uppercase tracking-wide text-ink-secondary"
          >
            Opportunity Type
          </label>
          <select
            id={`${idPrefix}-type`}
            name="type"
            defaultValue={currentQuery.type ?? ''}
            className="mt-1.5 min-h-10 w-full rounded-lg border border-control bg-card px-3 text-sm text-ink"
          >
            <option value="">All Types</option>
            {OPPORTUNITY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div>
        <label
          htmlFor={`${idPrefix}-status`}
          className="block text-[11px] font-semibold uppercase tracking-wide text-ink-secondary"
        >
          Status
        </label>
        <select
          id={`${idPrefix}-status`}
          name="status"
          defaultValue={currentQuery.status ?? ''}
          className="mt-1.5 min-h-10 w-full rounded-lg border border-control bg-card px-3 text-sm text-ink"
        >
          <option value="">Any Status</option>
          {LIFECYCLE_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-qualification`}
          className="block text-[11px] font-semibold uppercase tracking-wide text-ink-secondary"
        >
          Qualification
        </label>
        <select
          id={`${idPrefix}-qualification`}
          name="qualification"
          defaultValue={currentQuery.qualification ?? ''}
          className="mt-1.5 min-h-10 w-full rounded-lg border border-control bg-card px-3 text-sm text-ink"
        >
          <option value="">Any Qualification</option>
          {QUALIFICATION_OPTIONS.map((qual) => (
            <option key={qual} value={qual}>
              {qual}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2 pt-2">
        <button
          type="submit"
          className="min-h-11 w-full rounded-lg bg-ember px-4 text-sm font-semibold text-ink transition-colors hover:bg-ember-hover"
        >
          Apply Filters
        </button>
        <Link
          href={basePath}
          onClick={onSubmitClose}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-control bg-card px-4 text-sm font-medium text-ink-secondary hover:bg-subtle hover:text-ink"
        >
          Reset Filters
        </Link>
      </div>
    </form>
  );
}

export function FilterChips({
  basePath,
  currentQuery,
}: {
  basePath: string;
  currentQuery: OpportunityQueryParams;
}) {
  const entries: { key: keyof OpportunityQueryParams; label: string; value: string }[] = [];
  if (currentQuery.q) entries.push({ key: 'q', label: 'Search', value: currentQuery.q });
  if (currentQuery.category)
    entries.push({ key: 'category', label: 'Category', value: currentQuery.category });
  if (currentQuery.authority)
    entries.push({ key: 'authority', label: 'Authority', value: currentQuery.authority });
  if (currentQuery.region)
    entries.push({ key: 'region', label: 'Region', value: currentQuery.region });
  if (currentQuery.type) entries.push({ key: 'type', label: 'Type', value: currentQuery.type });
  if (currentQuery.status)
    entries.push({ key: 'status', label: 'Status', value: currentQuery.status });
  if (currentQuery.qualification)
    entries.push({
      key: 'qualification',
      label: 'Qualification',
      value: currentQuery.qualification,
    });

  if (entries.length === 0) return null;

  const buildWithout = (omitKey: keyof OpportunityQueryParams) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(currentQuery)) {
      if (v && k !== omitKey && k !== 'page' && k !== 'pageSize') {
        sp.set(k, String(v));
      }
    }
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <div aria-label="Active filters" className="mb-4 flex flex-wrap items-center gap-2">
      {entries.map((entry) => (
        <Link
          key={entry.key}
          href={buildWithout(entry.key)}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-hairline bg-raised px-3 py-1 text-xs font-medium text-ink hover:bg-subtle"
        >
          <span>
            {entry.label}: <strong>{entry.value}</strong>
          </span>
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="visually-hidden">Remove {entry.label} filter</span>
        </Link>
      ))}
    </div>
  );
}

export function FilterPanel({
  basePath,
  currentQuery,
  lockedCategory,
  lockedType,
  authorityOptions,
  regionOptions,
}: FilterPanelProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (mobileOpen && !dialog.open) dialog.showModal();
    else if (!mobileOpen && dialog.open) dialog.close();
  }, [mobileOpen]);

  const closeMobile = () => {
    setMobileOpen(false);
    openBtnRef.current?.focus();
  };

  return (
    <>
      {/* Mobile compact filter trigger (does not take over screen until opened) */}
      <div className="mb-4 lg:hidden">
        <button
          ref={openBtnRef}
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-filter-dialog"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-control bg-card px-4 text-sm font-semibold text-ink hover:bg-subtle"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>Filter &amp; Sort</span>
        </button>

        <dialog
          ref={dialogRef}
          id="mobile-filter-dialog"
          aria-label="Filter and sort opportunities"
          onCancel={(e) => {
            e.preventDefault();
            closeMobile();
          }}
          onClick={(e) => {
            if (e.target === dialogRef.current) closeMobile();
          }}
          className="navik-dialog fixed inset-0 h-dvh w-dvw"
        >
          <div className="ml-auto flex h-full w-full max-w-sm flex-col border-l border-hairline bg-card shadow-xl">
            <div className="flex items-center justify-between border-b border-hairline px-4 py-3.5">
              <h2 className="text-base font-bold text-ink">Filter &amp; Sort</h2>
              <button
                type="button"
                onClick={closeMobile}
                aria-label="Close filters"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-hairline text-ink-secondary hover:bg-subtle"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <FilterFormFields
                basePath={basePath}
                currentQuery={currentQuery}
                lockedCategory={lockedCategory}
                lockedType={lockedType}
                authorityOptions={authorityOptions}
                regionOptions={regionOptions}
                idPrefix="mobile-filter"
                onSubmitClose={() => setMobileOpen(false)}
              />
            </div>
          </div>
        </dialog>
      </div>

      {/* Desktop persistent filter sidebar */}
      <aside
        aria-label="Opportunity filters"
        className="hidden rounded-xl border border-hairline bg-card p-5 lg:block"
      >
        <h2 className="text-sm font-semibold text-ink">Filter &amp; Sort</h2>
        <div className="mt-4">
          <FilterFormFields
            basePath={basePath}
            currentQuery={currentQuery}
            lockedCategory={lockedCategory}
            lockedType={lockedType}
            authorityOptions={authorityOptions}
            regionOptions={regionOptions}
            idPrefix="desktop-filter"
          />
        </div>
      </aside>
    </>
  );
}

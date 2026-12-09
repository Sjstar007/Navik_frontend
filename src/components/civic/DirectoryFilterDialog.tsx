'use client';

import { BadgeCheck, SlidersHorizontal, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { civicCatalog } from '@/lib/civic-catalog';
import {
  matchesDirectorySelection,
  statuses,
  types,
  type DirectoryFacet,
  type DirectorySelection,
} from '@/lib/civic-directory-filters';

interface Props {
  basePath: string;
  selection: DirectorySelection & { q?: string; region?: string };
  facets: DirectoryFacet[] | null;
}

const selectStyle =
  'mt-2 w-full rounded-stitch-md border border-light-outline-variant bg-white px-4 py-3 text-body-lg';

export function DirectoryFilterDialog({ basePath, selection, facets }: Props) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(selection);
  const category = civicCatalog.find(({ id }) => id === draft.category);
  const count =
    facets && draft.q === selection.q && draft.region === selection.region
      ? facets.filter((facet) => matchesDirectorySelection(facet, draft)).length
      : null;

  function setFilter(key: keyof DirectorySelection, value?: string) {
    setDraft((current) => ({
      ...current,
      ...(key === 'category' ? { sub: undefined } : {}),
      [key]: value,
    }));
  }

  function reset() {
    setDraft(({ q, region }) => ({ q, region }));
  }

  function apply() {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(draft)) {
      if (value) params.set(key, value);
    }
    dialog.current?.close();
    router.push(params.size ? `${basePath}?${params.toString()}` : basePath);
  }

  const chips = [
    { key: 'category', value: category?.tab },
    { key: 'sub', value: category?.sub.find(([id]) => id === draft.sub)?.[1] },
    { key: 'type', value: types.find(({ id }) => id === draft.type)?.label ?? draft.type },
    { key: 'status', value: statuses.find(([id]) => id === draft.status)?.[1] },
    { key: 'verified', value: draft.verified ? 'Verified sources only' : undefined },
  ] as const;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={(event) => {
          const form = event.currentTarget.form;
          const data = form ? new FormData(form) : null;
          setDraft({
            ...selection,
            q: String(data?.get('q') ?? selection.q ?? '').trim() || undefined,
            region: String(data?.get('region') ?? selection.region ?? '') || undefined,
            status: String(data?.get('status') ?? selection.status ?? '') || undefined,
          });
          dialog.current?.showModal();
        }}
        className="civic-button-primary"
      >
        Filter
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="directory-filter-title"
        className="fixed inset-0 m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-[568px] overflow-y-auto rounded-stitch-md border border-light-outline-variant bg-white text-light-on-surface shadow-xl backdrop:bg-dark-ink/45"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant px-5 py-4 sm:px-6">
          <h2
            id="directory-filter-title"
            className="flex items-center gap-3 text-lg font-bold sm:text-[22px]"
          >
            <SlidersHorizontal size={20} aria-hidden="true" />
            Filter Opportunities
          </h2>
          <div className="flex items-center gap-3">
            {count !== null && (
              <span
                aria-live="polite"
                className="font-stitch-mono text-label-sm text-light-secondary"
              >
                {count} matching
              </span>
            )}
            <button
              type="button"
              onClick={reset}
              className="text-label-lg text-light-primary hover:underline"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close filters"
              className="grid size-8 place-items-center rounded-full hover:bg-light-surface-container"
            >
              <X size={17} />
            </button>
          </div>
        </header>
        {chips.some(({ value }) => value) && (
          <div
            aria-label="Active filters"
            className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant bg-light-surface-container px-5 py-4 sm:px-6"
          >
            <span className="font-stitch-mono text-mono-sm">ACTIVE:</span>
            {chips.map(
              ({ key, value }) =>
                value && (
                  <button
                    type="button"
                    key={key}
                    aria-label={`Remove ${value} filter`}
                    onClick={() => setFilter(key)}
                    className="inline-flex items-center gap-2 rounded-full border border-orange-border bg-orange-tint px-3 py-1 text-label-lg"
                  >
                    {value}
                    <X size={14} aria-hidden="true" />
                  </button>
                ),
            )}
          </div>
        )}
        <div className="space-y-5 px-5 py-5 sm:px-6">
          <label className="block text-label-lg">
            Category
            <select
              value={draft.category ?? ''}
              onChange={(event) => setFilter('category', event.target.value || undefined)}
              className={selectStyle}
            >
              <option value="">All Categories</option>
              {civicCatalog.map(({ id, tab }) => (
                <option key={id} value={id}>
                  {tab}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-label-lg">
            Sub-Category
            <select
              value={draft.sub ?? ''}
              onChange={(event) => setFilter('sub', event.target.value || undefined)}
              className={selectStyle}
            >
              <option value="">All Sub-Categories</option>
              {(category ? [category] : civicCatalog).flatMap(({ sub }) =>
                sub.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                )),
              )}
            </select>
          </label>
          <fieldset>
            <legend className="mb-2 text-label-lg">Opportunity Type</legend>
            <div className="flex flex-wrap gap-2">
              {[{ id: undefined, label: 'All Types' }, ...types].map(({ id, label }) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={draft.type === id}
                  onClick={() => setFilter('type', id)}
                  className="rounded-full border border-light-outline-variant px-3 py-1.5 text-label-lg aria-pressed:border-dark-ink aria-pressed:bg-dark-ink aria-pressed:text-white"
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="block text-label-lg">
            Lifecycle Status
            <select
              value={draft.status ?? ''}
              onChange={(event) => setFilter('status', event.target.value || undefined)}
              className={selectStyle}
            >
              <option value="">All Lifecycle Stages</option>
              {statuses.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-stitch-md border border-light-outline-variant bg-light-surface-container px-4 py-2.5 text-label-lg">
            <BadgeCheck size={18} className="text-orange" aria-hidden="true" />
            Verified sources only
            <input
              type="checkbox"
              className="ml-auto size-4 accent-light-primary"
              checked={Boolean(draft.verified)}
              onChange={(event) => setFilter('verified', event.target.checked ? '1' : undefined)}
            />
          </label>
        </div>
        <footer className="flex justify-between gap-3 border-t border-light-outline-variant px-5 py-4 sm:px-6">
          <button type="button" onClick={reset} className="civic-button-secondary px-5 py-3">
            Reset
          </button>
          <button type="button" onClick={apply} className="civic-button-primary px-5 py-3">
            Show {count === null ? '' : `${count} `}Opportunities
          </button>
        </footer>
      </dialog>
    </>
  );
}

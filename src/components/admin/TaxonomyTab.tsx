'use client';

import { useState } from 'react';
import Link from 'next/link';
import taxonomy from '@/data/exam-taxonomy.json';

const coverageLabels: Record<string, string> = {
  PRESENT: 'Matched to AvsarPath',
  MISSING: 'No match in audit',
  UNCERTAIN: 'Needs matching',
};

export function TaxonomyTab() {
  const [selected, setSelected] = useState('State PSC');
  const [search, setSearch] = useState('');
  const term = search.trim().toLowerCase();
  const category = taxonomy.find(({ name }) => name === selected);
  const exams = (category?.exams ?? []).filter(({ name, body }) =>
    `${name} ${body}`.toLowerCase().includes(term),
  );

  return (
    <div className="grid items-start gap-5 md:grid-cols-[14rem_minmax(0,1fr)]">
      <nav
        aria-label="Exam categories"
        className="overflow-hidden rounded-xl border border-hairline bg-card"
      >
        <ul className="grid grid-cols-2 gap-px p-2 md:grid-cols-1">
          {taxonomy.map(({ name, exams }) => (
            <li key={name}>
              <button
                type="button"
                aria-pressed={selected === name}
                onClick={() => setSelected(name)}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-ink hover:bg-subtle aria-pressed:bg-ember/20 aria-pressed:font-semibold"
              >
                <span>{name}</span>
                <span className="text-xs tabular-nums text-ink-secondary">{exams.length}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <section
        aria-labelledby="taxonomy-category-heading"
        className="rounded-xl border border-hairline bg-card"
      >
        <div className="space-y-3 border-b border-hairline p-4 sm:p-5">
          <h2 id="taxonomy-category-heading" className="text-lg font-bold text-ink">
            {selected}
          </h2>
          <label htmlFor="taxonomy-search" className="block text-sm font-semibold text-ink">
            Search this category
          </label>
          <input
            id="taxonomy-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-h-10 w-full max-w-md rounded-lg border border-control bg-subtle px-3 text-ink"
          />
          <p className="text-xs text-ink-secondary">
            Coverage comes from the 7 December 2026 taxonomy audit.
          </p>
        </div>
        {exams.length ? (
          <ul className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
            {exams.map(({ name, body, status, href }, index) => (
              <li key={`${name}-${index}`} className="rounded-lg border border-hairline p-3">
                {href ? (
                  <Link href={href} className="text-sm font-semibold text-ink underline">
                    {name}
                  </Link>
                ) : (
                  <p className="text-sm font-semibold text-ink">{name}</p>
                )}
                {body ? <p className="mt-1 text-xs text-ink-secondary">{body}</p> : null}
                <p className="mt-1 text-xs text-ink-secondary">{coverageLabels[status]}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="p-5 text-sm text-ink-secondary">
            No exams match this search.
          </p>
        )}
      </section>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ALL_JOB_HUBS, CATEGORY_HUBS } from '@/lib/catalog-config';
import { adminProxyFetch, type AdminOpportunityListItem } from './admin-types';

const publicHubs = [
  ...ALL_JOB_HUBS,
  ...Object.values(CATEGORY_HUBS).filter((hub) => hub.slug !== 'updates'),
];

async function loadPublishedListings(signal: AbortSignal) {
  async function loadPage(page: number) {
    return adminProxyFetch<{
      items: AdminOpportunityListItem[];
      total: number;
      totalPages: number;
    }>(`opportunities?publicationStatus=PUBLISHED&pageSize=100&page=${page}`, { signal });
  }

  const first = await loadPage(1);
  const records = new Map(first.items.map((item) => [item.id, item]));
  for (let page = 2; page <= first.totalPages; page += 1) {
    for (const item of (await loadPage(page)).items) records.set(item.id, item);
  }
  if (records.size !== first.total) {
    throw new Error(
      'The published inventory changed while loading. Retry to refresh the directory.',
    );
  }
  return [...records.values()].filter((item) => item.publicationStatus === 'PUBLISHED');
}

function buildDirectory(listings: AdminOpportunityListItem[]) {
  const slugs = new Set([
    ...publicHubs.map((hub) => hub.slug),
    ...listings.map((item) => item.category),
  ]);
  return [...slugs]
    .map((slug) => {
      const hub = publicHubs.find((entry) => entry.slug === slug);
      const query = hub?.defaultQuery;
      const matches = listings.filter((item) =>
        hub
          ? (!query?.category || query.category === item.category) &&
            (!query?.region || query.region === item.region) &&
            (!query?.type || query.type === item.opportunityType)
          : item.category === slug,
      );
      const authorities = new Map<
        string,
        { name: string; shortName: string | null; count: number }
      >();
      for (const item of matches) {
        const authority = authorities.get(item.authorityId);
        if (authority) authority.count += 1;
        else
          authorities.set(item.authorityId, {
            name: item.authorityName,
            shortName: item.authorityShortName,
            count: 1,
          });
      }
      return {
        slug,
        label: hub?.shortTitle ?? slug.replace(/-/g, ' '),
        href: hub?.href,
        count: matches.length,
        authorities: [...authorities.entries()].sort(([, a], [, b]) =>
          a.name.localeCompare(b.name),
        ),
      };
    })
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function TaxonomyTab() {
  const [listings, setListings] = useState<AdminOpportunityListItem[] | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    loadPublishedListings(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setListings(items);
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted) {
          setError(failure instanceof Error ? failure.message : 'Unable to load the taxonomy.');
        }
      });
    return () => controller.abort();
  }, [attempt]);

  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-control bg-card p-5">
        <p>{error}</p>
        <button
          type="button"
          className="mt-3 rounded-lg border border-control px-4 py-2 text-sm font-semibold"
          onClick={() => {
            setError('');
            setAttempt((value) => value + 1);
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!listings) return <p role="status">Loading published categories and conducting bodies…</p>;

  const term = search.trim().toLowerCase();
  const categories = buildDirectory(listings).flatMap((category) => {
    if (`${category.label} ${category.slug}`.toLowerCase().includes(term)) return [category];
    const authorities = category.authorities.filter(([, authority]) =>
      `${authority.name} ${authority.shortName ?? ''}`.toLowerCase().includes(term),
    );
    return authorities.length ? [{ ...category, authorities }] : [];
  });

  return (
    <section aria-label="Taxonomy directory" className="space-y-4">
      <div className="rounded-xl border border-hairline bg-card p-4">
        <label htmlFor="taxonomy-search" className="block text-sm font-semibold text-ink">
          Search categories or conducting bodies
        </label>
        <input
          id="taxonomy-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="mt-2 min-h-10 w-full max-w-md rounded-lg border border-control bg-subtle px-3 text-ink"
        />
        <p className="mt-2 text-xs text-ink-secondary">
          Subcategories are conducting bodies with published listings. Public hubs can overlap.
        </p>
      </div>

      {!categories.length ? (
        <p role="status">No categories or conducting bodies match your search.</p>
      ) : null}
      {categories.map(({ slug, label, href, count, authorities }) => (
        <details
          key={slug}
          open={term ? true : undefined}
          className="rounded-xl border border-hairline bg-card"
        >
          <summary className="cursor-pointer rounded-xl px-4 py-3 font-semibold text-ink">
            <span className="capitalize">{label}</span>{' '}
            <span className="font-mono text-xs font-normal text-ink-secondary">{slug}</span>
            <span className="ml-3 text-xs font-normal text-ink-secondary">{count} published</span>
          </summary>
          <div className="border-t border-hairline px-4 py-3">
            {href ? (
              <Link href={href} className="mb-3 inline-block text-sm font-semibold underline">
                Open {label} on AvsarPath
              </Link>
            ) : null}
            {authorities.length ? (
              <ul className="divide-y divide-hairline text-sm">
                {authorities.map(([id, authority]) => (
                  <li key={id} className="flex justify-between gap-4 py-2">
                    <span>{authority.name}</span>
                    <span className="shrink-0 tabular-nums text-ink-secondary">
                      {authority.count} published
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-secondary">No published listings in this category.</p>
            )}
          </div>
        </details>
      ))}
    </section>
  );
}

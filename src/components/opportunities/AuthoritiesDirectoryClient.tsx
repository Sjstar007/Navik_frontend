'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Search } from 'lucide-react';
import { ClientPagination } from '@/components/common/ClientPagination';
import type { AuthorityDto } from '@/types/opportunity';

interface AuthoritiesDirectoryClientProps {
  authorities: AuthorityDto[];
}

const AUTHORITIES_PAGE_SIZE = 24;

export function formatAuthorityDisplayName(auth: Pick<AuthorityDto, 'name' | 'shortName'>): string {
  const short = auth.shortName?.trim();
  if (!short || short.toLowerCase() === auth.name.trim().toLowerCase()) {
    return auth.name;
  }
  if (auth.name.toLowerCase().includes(`(${short.toLowerCase()})`)) {
    return auth.name;
  }
  return `${auth.name} (${short})`;
}

export function AuthoritiesDirectoryClient({ authorities }: AuthoritiesDirectoryClientProps) {
  const [query, setQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All Regions');
  const [page, setPage] = useState(1);

  const regionOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const auth of authorities) {
      counts.set(auth.region, (counts.get(auth.region) ?? 0) + 1);
    }
    return [
      'All Regions',
      ...Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 8)
        .map(([region]) => region),
    ];
  }, [authorities]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return authorities.filter((auth) => {
      if (selectedRegion !== 'All Regions' && auth.region !== selectedRegion) {
        return false;
      }
      if (!q) return true;
      return `${auth.name} ${auth.shortName} ${auth.region} ${auth.authorityType} ${auth.officialDomain}`
        .toLowerCase()
        .includes(q);
    });
  }, [authorities, query, selectedRegion]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / AUTHORITIES_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedAuthorities = filtered.slice(
    (currentPage - 1) * AUTHORITIES_PAGE_SIZE,
    currentPage * AUTHORITIES_PAGE_SIZE,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-hairline bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <label htmlFor="authorities-search" className="visually-hidden">
            Search conducting authorities
          </label>
          <input
            id="authorities-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={`Search ${authorities.length} commissions, boards, or domains...`}
            className="min-h-10 w-full rounded-xl border border-control bg-subtle pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-ember focus:bg-card"
          />
        </div>

        <p role="status" aria-live="polite" className="tabular-nums text-xs text-ink-secondary">
          Showing <strong className="text-ink">{filtered.length}</strong> of{' '}
          <strong className="text-ink">{authorities.length}</strong> authorities
        </p>
      </div>

      <div
        className="flex flex-wrap gap-1.5"
        role="group"
        aria-label="Filter authorities by region"
      >
        {regionOptions.map((region) => {
          const active = selectedRegion === region;
          return (
            <button
              key={region}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setSelectedRegion(region);
                setPage(1);
              }}
              className={`inline-flex min-h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors ${
                active
                  ? 'border-ember bg-[#FDECE4] font-semibold text-ink'
                  : 'border-hairline bg-card text-ink-secondary hover:border-control hover:text-ink'
              }`}
            >
              {region}
            </button>
          );
        })}
      </div>

      {pagedAuthorities.length === 0 ? (
        <div className="rounded-xl border border-hairline bg-card p-8 text-center">
          <p className="text-base font-semibold text-ink">No matching authorities found</p>
          <p className="mt-1 text-xs text-ink-secondary">
            Try clearing your search keyword or switching region filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedRegion('All Regions');
              setPage(1);
            }}
            className="mt-4 inline-flex min-h-9 items-center rounded-lg bg-ember px-4 text-xs font-semibold text-ink hover:bg-ember-hover"
          >
            Reset Authority Filter
          </button>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pagedAuthorities.map((auth) => (
            <li
              key={auth.slug}
              className="flex flex-col justify-between rounded-xl border border-hairline bg-card p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-raised px-2 py-0.5 text-xs font-semibold text-ink-secondary">
                    {auth.region}
                  </span>
                  {typeof auth.publishedCount === 'number' ? (
                    <span className="tabular-nums text-[11px] font-medium text-ink-muted">
                      {auth.publishedCount} {auth.publishedCount === 1 ? 'listing' : 'listings'}
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-2.5 text-lg font-bold text-ink">
                  <Link
                    href={`/authorities/${auth.slug}`}
                    className="hover:text-ember-text hover:underline"
                  >
                    {formatAuthorityDisplayName(auth)}
                  </Link>
                </h2>
                <p className="mt-1 text-xs font-medium text-ink-muted">{auth.authorityType}</p>
                <p className="mt-2 text-sm text-ink-secondary">{auth.description}</p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 text-xs">
                <Link
                  href={`/authorities/${auth.slug}`}
                  className="font-semibold text-ember-text hover:underline"
                >
                  View updates &rarr;
                </Link>
                <a
                  href={auth.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline"
                >
                  <span>{auth.officialDomain}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ClientPagination
        page={currentPage}
        totalPages={totalPages}
        totalItems={filtered.length}
        pageSize={AUTHORITIES_PAGE_SIZE}
        itemLabel="authorities"
        onPageChange={setPage}
      />
    </div>
  );
}

'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import type { AdminAuthorityOption } from './admin-types';

interface SearchableAuthoritySelectProps {
  authorities: AdminAuthorityOption[];
  value: string;
  onChange: (authorityId: string) => void;
  disabled?: boolean;
  ariaLabel?: string;
}

export function SearchableAuthoritySelect({
  authorities,
  value,
  onChange,
  disabled = false,
  ariaLabel = 'Conducting Authority',
}: SearchableAuthoritySelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = useMemo(
    () => authorities.find((a) => a.id === value) ?? null,
    [authorities, value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return authorities;
    return authorities.filter((a) =>
      `${a.name} ${a.shortName} ${a.region} ${a.slug}`.toLowerCase().includes(q),
    );
  }, [authorities, query]);

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="mt-1 flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border border-control bg-subtle px-3 text-left text-sm text-ink hover:bg-card disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="truncate">
          {selected ? `${selected.name} (${selected.region})` : 'Select conducting authority...'}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
      </button>

      {open && !disabled ? (
        <div className="absolute z-40 mt-1 w-full rounded-xl border border-hairline bg-card p-2 shadow-xl">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter 180+ authorities..."
              className="min-h-9 w-full rounded-lg border border-control bg-subtle pr-2.5 pl-8 text-xs text-ink focus:border-ember focus:bg-card"
            />
          </div>

          <ul
            role="listbox"
            aria-label="Matching conducting authorities"
            className="mt-2 max-h-56 overflow-y-auto divide-y divide-hairline/60 text-xs"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-2.5 text-ink-muted">No matching authority found.</li>
            ) : (
              filtered.map((auth) => {
                const isSelected = auth.id === value;
                return (
                  <li key={auth.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(auth.id);
                        setOpen(false);
                        setQuery('');
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                        isSelected
                          ? 'bg-[#FDECE4] font-semibold text-ink'
                          : 'text-ink hover:bg-subtle'
                      }`}
                    >
                      <span className="truncate">
                        {auth.name}
                        {auth.shortName && auth.shortName.toLowerCase() !== auth.name.toLowerCase()
                          ? ` (${auth.shortName})`
                          : ''}
                      </span>
                      <span className="shrink-0 rounded bg-raised px-1.5 py-0.5 text-[10px] text-ink-muted">
                        {auth.region}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

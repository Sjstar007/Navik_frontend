'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, BadgeCheck } from 'lucide-react';
import { useState } from 'react';
import { formatIstDate } from '@/lib/formatters';
import type { OpportunityCardDto } from '@/types/opportunity';

const scopes = [
  { id: 'all', label: 'All India' },
  { id: 'central', label: 'Central Govt' },
  { id: 'state', label: 'State Govt' },
  { id: 'schemes', label: 'Scholarships & Schemes' },
];

interface DiscoveryCategory {
  id: string;
  tab: string;
  title: string;
  scope: string;
  scopeLabel: string;
  count: number | null;
  sub: Array<{ id: string; label: string }>;
}

export function HomeDiscovery({
  categories,
  total,
  authorities,
}: {
  categories: DiscoveryCategory[];
  total: number | null;
  authorities: number;
}) {
  const [scope, setScope] = useState('all');
  const [category, setCategory] = useState('all');
  const tabs = [
    { id: 'all', tab: 'All Categories' },
    ...categories,
    { id: 'scholarships-only', tab: 'Scholarships' },
  ];
  const visible = categories.filter((card) => {
    const scoped =
      scope === 'all' || scope === card.scope || (scope === 'central' && card.scope === 'national');
    return (
      scoped &&
      (category === 'all' ||
        card.id === (category === 'scholarships-only' ? 'scholarships' : category))
    );
  });

  return (
    <section id="exam-finder" className="scroll-mt-24 border-b border-light-outline-variant">
      <div className="mx-auto max-w-[1200px] px-gutter-md py-section md:px-page-margin">
        <div className="mb-gutter-lg flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">
              Browse Categories &amp; Sub-Categories
            </h2>
            <p
              aria-live="polite"
              className="mt-1 font-stitch-mono text-mono-sm text-light-on-surface-variant"
            >
              Showing {visible.length} categories ·{' '}
              {visible.reduce((count, card) => count + card.sub.length, 0)} sub-categories
            </p>
          </div>
          {scope !== 'all' || category !== 'all' ? (
            <button
              type="button"
              onClick={() => {
                setScope('all');
                setCategory('all');
              }}
              className="text-label-lg text-light-primary hover:underline"
            >
              Reset all filters
            </button>
          ) : null}
        </div>
        <div
          role="group"
          aria-label="Filter categories by scope"
          className="mb-gutter-lg flex flex-wrap gap-gutter-sm"
        >
          {scopes.map(({ id, label }) => (
            <button
              type="button"
              key={id}
              aria-pressed={scope === id}
              onClick={() => setScope(id)}
              className="rounded-full border border-light-outline-variant bg-white px-4 py-1.5 text-label-sm aria-pressed:border-dark-ink aria-pressed:bg-dark-ink aria-pressed:text-cream"
            >
              {label}
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label="Categories"
          className="mb-gutter-lg flex flex-wrap gap-x-gutter-lg gap-y-2 border-b border-light-outline-variant"
        >
          {tabs.map(({ id, tab }) => (
            <button
              type="button"
              key={id}
              aria-pressed={category === id}
              onClick={() => setCategory(id)}
              className="border-b-2 border-transparent pb-3 text-label-lg text-light-on-surface-variant aria-pressed:border-orange aria-pressed:text-light-on-surface"
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="grid gap-gutter-md md:grid-cols-2">
          {visible.map((card) => (
            <article
              key={card.id}
              className="flex flex-col justify-between gap-4 rounded-stitch-md border border-light-outline-variant bg-white p-5"
            >
              <header className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-stitch-mono text-mono-sm uppercase text-light-on-surface-variant">
                    Category · {card.scopeLabel}
                  </span>
                  <span className="rounded-full border border-light-outline-variant bg-light-surface-container px-2.5 py-0.5 text-label-sm">
                    {card.sub.length} Sub-Categories
                  </span>
                </div>
                <h3 className="text-title-lg">{card.title}</h3>
              </header>
              <div className="flex flex-wrap gap-gutter-xs">
                {card.sub.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/opportunities?sub=${sub.id}`}
                    className="rounded-stitch border border-light-outline-variant bg-cream px-2.5 py-1 text-body-md hover:border-light-primary"
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
              <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-light-outline-variant pt-3">
                {card.count !== null ? (
                  <span className="inline-flex items-center gap-1 text-label-sm text-light-on-surface-variant">
                    <BadgeCheck size={16} className="text-orange" aria-hidden="true" />
                    {card.count} opportunities
                  </span>
                ) : null}
                <Link
                  href={`/opportunities?category=${category === 'scholarships-only' ? 'scholarships&type=SCHOLARSHIP' : card.id}`}
                  className="text-label-lg text-light-primary hover:underline"
                >
                  View Opportunities →
                </Link>
              </footer>
            </article>
          ))}
        </div>
        {!visible.length && (
          <p className="rounded-stitch-md border border-light-outline-variant bg-light-surface-container p-8 text-center">
            No matching categories in this view.
          </p>
        )}
        <div className="mt-gutter-xl flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/opportunities"
            className="rounded-stitch border border-light-outline-variant bg-white px-6 py-3 text-label-lg hover:bg-light-surface-container"
          >
            Browse all {total ?? ''} opportunities
          </Link>
          <Link href="/authorities" className="text-label-lg text-light-primary hover:underline">
            Explore {authorities} authorities →
          </Link>
        </div>
      </div>
    </section>
  );
}

export function CivicHotTopics({ items }: { items: OpportunityCardDto[] }) {
  const [start, setStart] = useState(0);
  if (!items.length) return null;
  const rotate = (delta: number) =>
    setStart((value) => (value + delta + items.length) % items.length);
  const visible = [...items.slice(start), ...items.slice(0, start)].slice(0, 4);
  return (
    <section
      id="hot-topics"
      className="border-b border-light-outline-variant bg-light-surface-container"
    >
      <div className="mx-auto max-w-[1200px] px-gutter-md py-gutter-xl md:px-page-margin">
        <div className="mb-gutter-lg flex items-end justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg">
              Hot Topics
            </h2>
            <p className="mt-1 text-body-md text-light-on-surface-variant">
              Active national cycles and upcoming deadlines
            </p>
          </div>
          {items.length > 1 && (
            <div className="flex gap-2">
              {[
                { direction: -1, label: 'Previous hot topic', Icon: ArrowLeft },
                { direction: 1, label: 'Next hot topic', Icon: ArrowRight },
              ].map(({ direction, label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  onClick={() => rotate(direction)}
                  className="grid size-10 place-items-center rounded-full border border-light-outline-variant bg-white hover:border-orange"
                >
                  <Icon size={20} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((item) => (
            <Link
              key={item.id}
              href={`/opportunities/${item.slug}`}
              className="civic-card flex flex-col justify-between gap-3 hover:border-orange"
            >
              <div className="flex justify-between gap-3">
                <div>
                  <p className="font-stitch-mono text-mono-sm text-light-secondary">
                    {item.lifecycleStatus.replaceAll('_', ' ')}
                  </p>
                  <h3 className="mt-1 text-title-md">{item.title}</h3>
                  <p className="mt-1 text-body-md text-light-on-surface-variant">
                    {item.authorityName}
                  </p>
                </div>
                {item.confidenceStatus === 'VERIFIED' && (
                  <BadgeCheck
                    aria-label="Verified official source"
                    className="civic-icon-verified"
                  />
                )}
              </div>
              {item.applicationCloseAt && (
                <p className="border-t border-light-outline-variant pt-2 text-body-md text-light-on-surface-variant">
                  Ends {formatIstDate(item.applicationCloseAt)}
                </p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

'use client';

import { localizedPath, normalizePilotSearch, translate, type Locale } from '@/lib/localization';
import { useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, Search } from 'lucide-react';
import { ClientPagination } from '@/components/common/ClientPagination';
import { formatAuthorityDisplayName } from '@/lib/formatters';
import type { AuthorityDto } from '@/types/opportunity';

interface AuthoritiesDirectoryClientProps {
  authorities: AuthorityDto[];
  locale?: Locale;
}

const AUTHORITIES_PAGE_SIZE = 9;

export function AuthoritiesDirectoryClient({
  authorities,
  locale = 'en',
}: AuthoritiesDirectoryClientProps) {
  const t = (text: string) => translate(locale, text);
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('all');
  const [page, setPage] = useState(1);

  const groups = [
    ['all', 'All Authorities'],
    ['central', 'Central Commissions'],
    ['state', 'State PSC & Boards'],
    ['banking', 'Banking & Regulatory'],
    ['education', 'Testing & Education'],
  ] as const;
  const filtered = authorities.filter((authority) => {
    const facts = `${authority.name} ${authority.shortName} ${authority.region} ${authority.officialDomain}`;
    if (!facts.toLowerCase().includes(normalizePilotSearch(query.trim()).toLowerCase()))
      return false;
    if (level === 'central')
      return (
        authority.region === 'All India' &&
        /commission|railway recruitment|union public service/i.test(facts)
      );
    if (level === 'state')
      return authority.region !== 'All India' && /commission|board/i.test(facts);
    if (level === 'banking') return /bank|insurance|securities|regulatory/i.test(facts);
    if (level === 'education')
      return /testing|education|university|academic|examination/i.test(facts);
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / AUTHORITIES_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * AUTHORITIES_PAGE_SIZE,
    currentPage * AUTHORITIES_PAGE_SIZE,
  );

  return (
    <>
      <section className="border-b border-light-outline-variant">
        <div className="mx-auto max-w-[1200px] space-y-4 px-gutter-md py-gutter-xl md:px-page-margin">
          <nav aria-label={t('Breadcrumb')} className="font-stitch-mono text-mono-sm">
            <Link href={localizedPath('/', locale)} className="hover:underline">
              {t('Home')}
            </Link>{' '}
            / {t('Authorities')}
          </nav>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1
                id="main-heading"
                className="font-headline text-headline-lg-mobile md:text-display-lg"
              >
                {t('Official Authorities Directory')}
              </h1>
              <p className="mt-1 text-body-lg text-light-on-surface-variant">
                {locale === 'hi'
                  ? `AvsarPath पर सूचीबद्ध ${authorities.length} आयोग, भर्ती बोर्ड और मंत्रालय देखें।`
                  : `Browse ${authorities.length} central commissions, state PSCs, recruitment boards, and ministries tracked on AvsarPath.`}
              </p>
            </div>
            <p role="status" className="font-stitch-mono text-mono-sm">
              {locale === 'hi'
                ? `${filtered.length} में से ${visible.length} संस्थाएँ`
                : `Showing ${visible.length} of ${filtered.length} authorities`}
            </p>
          </div>
          <div
            role="search"
            className="flex max-w-2xl items-center gap-2 rounded-stitch-md border border-light-outline-variant bg-white p-1.5"
          >
            <Search className="ml-2 size-5 shrink-0" aria-hidden="true" />
            <input
              type="search"
              aria-label={t('Search authorities by name, acronym, or state')}
              placeholder={t('Search by name, acronym, or state…')}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              className="min-w-0 flex-1 px-2 py-2 text-body-md"
            />
          </div>
        </div>
      </section>
      <section className="border-b border-light-outline-variant">
        <div className="mx-auto max-w-[1200px] space-y-6 px-gutter-md py-gutter-xl md:px-page-margin">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={t('Filter authorities by level')}
          >
            {groups.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={level === id}
                onClick={() => {
                  setLevel(id);
                  setPage(1);
                }}
                className="rounded-full border border-light-outline-variant bg-white px-4 py-1.5 text-label-sm aria-pressed:border-dark-ink aria-pressed:bg-dark-ink aria-pressed:text-white"
              >
                {t(label)}
              </button>
            ))}
          </div>
          {!visible.length && (
            <p className="rounded-stitch-md border border-light-outline-variant bg-light-surface-container p-8 text-center">
              {t('No matching authorities found.')}
            </p>
          )}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((auth) => (
              <li key={auth.slug}>
                <Link
                  href={localizedPath(`/authorities/${auth.slug}`, locale)}
                  className="flex h-full flex-col justify-between gap-3 rounded-stitch-md border border-light-outline-variant bg-white p-5 hover:border-orange"
                >
                  <p className="font-stitch-mono text-mono-sm uppercase text-light-on-surface-variant">
                    {t(auth.region)}
                  </p>
                  <h2 lang="en" className="text-title-md">
                    {formatAuthorityDisplayName(auth)}
                  </h2>
                  <p lang="en" className="text-body-md text-light-on-surface-variant">
                    {auth.description}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-light-outline-variant pt-2 text-label-sm">
                    <span className="inline-flex items-center gap-1 text-light-secondary">
                      <BadgeCheck size={16} className="text-orange" aria-hidden="true" />
                      {auth.officialDomain}
                    </span>
                    {typeof auth.publishedCount === 'number' && (
                      <span>
                        {auth.publishedCount} {locale === 'hi' ? 'अवसर' : 'opportunities'}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <ClientPagination
            page={currentPage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={AUTHORITIES_PAGE_SIZE}
            itemLabel="authorities"
            locale={locale}
            onPageChange={setPage}
          />
        </div>
      </section>
    </>
  );
}

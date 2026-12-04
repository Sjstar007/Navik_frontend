import { Breadcrumbs, type BreadcrumbItem } from '@/components/common/Breadcrumbs';
import { DisclaimerNotice } from '@/components/common/DisclaimerNotice';
import { Pagination } from '@/components/common/Pagination';
import { SamplePreviewBanner } from '@/components/common/SamplePreviewBanner';
import { FilterChips, FilterPanel } from '@/components/opportunities/FilterPanel';
import { OpportunityList } from '@/components/opportunities/OpportunityList';
import { GlobalSearch } from '@/components/search/GlobalSearch';
import { fetchOpportunities } from '@/lib/opportunities-service';
import type {
  LifecycleStatus,
  OpportunityQueryParams,
  OpportunitySortOption,
  OpportunityType,
} from '@/types/opportunity';

export type RawSearchParams = Record<string, string | string[] | undefined>;

function readSingleParam(params: RawSearchParams, key: string): string | undefined {
  const val = params[key];
  if (Array.isArray(val)) return val[0];
  return val;
}

export function parseQueryFromSearchParams(
  raw: RawSearchParams,
  defaults: OpportunityQueryParams = {},
): OpportunityQueryParams {
  const pageRaw = Number(readSingleParam(raw, 'page') ?? defaults.page ?? 1);
  const sortRaw = readSingleParam(raw, 'sort') ?? defaults.sort ?? 'updated';
  const sort: OpportunitySortOption =
    sortRaw === 'deadline' || sortRaw === 'published' ? sortRaw : 'updated';

  return {
    q: readSingleParam(raw, 'q') ?? defaults.q,
    category: readSingleParam(raw, 'category') ?? defaults.category,
    authority: readSingleParam(raw, 'authority') ?? defaults.authority,
    region: readSingleParam(raw, 'region') ?? defaults.region,
    type: (readSingleParam(raw, 'type') as OpportunityType | undefined) ?? defaults.type,
    status: (readSingleParam(raw, 'status') as LifecycleStatus | undefined) ?? defaults.status,
    qualification: readSingleParam(raw, 'qualification') ?? defaults.qualification,
    sort,
    page: Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1,
    pageSize: defaults.pageSize ?? 12,
  };
}

interface ListingHubViewProps {
  title: string;
  description: string;
  basePath: string;
  breadcrumbs: BreadcrumbItem[];
  rawSearchParams: RawSearchParams;
  defaultQuery?: OpportunityQueryParams;
  lockedCategory?: string;
  lockedType?: OpportunityType;
  showSearchBar?: boolean;
}

export async function ListingHubView({
  title,
  description,
  basePath,
  breadcrumbs,
  rawSearchParams,
  defaultQuery = {},
  lockedCategory,
  lockedType,
  showSearchBar = false,
}: ListingHubViewProps) {
  const query = parseQueryFromSearchParams(rawSearchParams, defaultQuery);
  const result = await fetchOpportunities(query);

  const flatParams: Record<string, string | undefined> = {
    q: query.q,
    category: query.category,
    authority: query.authority,
    region: query.region,
    type: query.type || undefined,
    status: query.status || undefined,
    qualification: query.qualification,
    sort: query.sort,
  };

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumbs items={breadcrumbs} />
        <h1
          id="main-heading"
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          {title}
        </h1>
        <p className="mt-2 max-w-3xl text-base text-slate-700">{description}</p>
      </div>

      {showSearchBar ? (
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <GlobalSearch
            defaultQuery={query.q ?? ''}
            showSuggestions
            inputId="listing-search-input"
          />
        </div>
      ) : null}

      {result.isSampleData ? <SamplePreviewBanner /> : null}

      <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:items-start">
        <FilterPanel
          basePath={basePath}
          currentQuery={query}
          lockedCategory={lockedCategory}
          lockedType={lockedType}
        />

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-700" role="status" aria-live="polite">
              Showing <strong className="text-slate-900">{result.items.length}</strong> of{' '}
              <strong className="text-slate-900">{result.total}</strong>{' '}
              {result.total === 1 ? 'opportunity' : 'opportunities'}
              {query.q ? (
                <span>
                  {' '}
                  for <strong className="text-slate-900">&ldquo;{query.q}&rdquo;</strong>
                </span>
              ) : null}
            </p>
          </div>

          <FilterChips basePath={basePath} currentQuery={query} />

          <OpportunityList
            items={result.items}
            apiError={result.apiError}
            highlightQuery={query.q}
            resetHref={basePath}
            retryHref={basePath}
          />

          <Pagination
            basePath={basePath}
            searchParams={flatParams}
            page={result.page}
            totalPages={result.totalPages}
          />
        </div>
      </div>

      <DisclaimerNotice />
    </div>
  );
}

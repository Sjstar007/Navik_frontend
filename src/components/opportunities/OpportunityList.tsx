import { EmptyState, ErrorState } from '@/components/common/States';
import { OpportunityCard } from './OpportunityCard';
import type { OpportunityCardDto } from '@/types/opportunity';

interface OpportunityListProps {
  items: OpportunityCardDto[];
  apiError?: string;
  highlightQuery?: string;
  resetHref?: string;
  retryHref?: string;
}

export function OpportunityList({
  items,
  apiError,
  highlightQuery,
  resetHref,
  retryHref,
}: OpportunityListProps) {
  if (apiError) {
    return <ErrorState message={apiError} retryHref={retryHref} />;
  }

  if (items.length === 0) {
    return <EmptyState resetHref={resetHref} />;
  }

  return (
    <ul className="space-y-4">
      {items.map((opportunity) => (
        <li key={opportunity.id}>
          <OpportunityCard opportunity={opportunity} highlightQuery={highlightQuery} />
        </li>
      ))}
    </ul>
  );
}

import { ExternalLink, FileText } from 'lucide-react';
import { VerificationLabel } from '@/components/common/VerificationLabel';
import type { PreviousYearPaperDto } from '@/types/opportunity';

interface PreviousYearPapersSectionProps {
  papers?: PreviousYearPaperDto[];
  examTitle: string;
}

export function PreviousYearPapersSection({
  papers = [],
  examTitle,
}: PreviousYearPapersSectionProps) {
  return (
    <section
      id="previous-papers-section"
      aria-labelledby="previous-papers-heading"
      className="rounded-xl border border-hairline bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3.5">
        <div>
          <h2 id="previous-papers-heading" className="text-base font-bold text-ink sm:text-lg">
            Previous Years&apos; Question Papers
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Official question booklets &amp; previous papers verified for {examTitle}.
          </p>
        </div>
        <span className="tabular-nums rounded-md bg-raised px-2.5 py-0.5 text-xs font-semibold text-ink">
          {papers.length} {papers.length === 1 ? 'paper' : 'papers'}
        </span>
      </div>

      {papers.length > 0 ? (
        <ul className="mt-4 divide-y divide-hairline">
          {papers.map((paper) => (
            <li
              key={paper.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-0"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tabular-nums rounded-md border border-ember/25 bg-[#FDECE4] px-2 py-0.5 text-xs font-bold text-ink">
                    {paper.year}
                  </span>
                  <FileText className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                  <span className="text-sm font-semibold text-ink">{paper.title}</span>
                  <VerificationLabel
                    confidence={paper.confidenceStatus}
                    isTentative={paper.confidenceStatus === 'TENTATIVE'}
                    compact
                  />
                </div>
                {paper.sourceTitle ? (
                  <p className="mt-1 text-[11px] text-ink-muted">Source: {paper.sourceTitle}</p>
                ) : null}
              </div>

              <a
                href={paper.paperUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-control bg-subtle px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-teal-700/50 hover:bg-teal-50/50"
              >
                <span>Open Paper PDF</span>
                <ExternalLink className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                <span className="visually-hidden">(opens official paper PDF in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-ink-secondary">
          No previous years&apos; question papers have been linked for this exam yet. Check the
          conducting authority&apos;s official archive via the portal button.
        </p>
      )}
    </section>
  );
}

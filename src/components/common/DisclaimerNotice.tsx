import Link from 'next/link';
import { publicEnv } from '@/lib/env';

interface DisclaimerNoticeProps {
  opportunitySlug?: string;
  compact?: boolean;
}

export function DisclaimerNotice({ opportunitySlug, compact = false }: DisclaimerNoticeProps) {
  const reportHref = opportunitySlug
    ? `/contact?opportunity=${encodeURIComponent(opportunitySlug)}`
    : '/contact';

  return (
    <aside
      aria-label="Independent platform disclaimer"
      className="rounded-xl border border-hairline bg-subtle p-4 text-sm text-ink-secondary sm:p-5"
    >
      <p className="font-semibold text-ink">
        Independent information platform — not a government website.
      </p>
      {!compact ? (
        <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
          {publicEnv.NEXT_PUBLIC_APP_NAME} summarizes public notices for discovery only. Always
          verify final dates, fees, and eligibility on the official authority notification; the
          official notice prevails.
        </p>
      ) : null}
      <p className="mt-2 text-xs text-ink-secondary">
        Spot an outdated date or broken official link?{' '}
        <Link
          href={reportHref}
          className="font-semibold text-ink underline decoration-ink-muted/50 underline-offset-2 transition-colors hover:text-ember-text hover:decoration-ember"
        >
          Report a correction
        </Link>
        .
      </p>
    </aside>
  );
}

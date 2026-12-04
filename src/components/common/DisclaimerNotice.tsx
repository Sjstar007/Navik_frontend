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
      className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800"
    >
      <p className="font-semibold text-slate-900">
        Independent information platform — not a government website.
      </p>
      {!compact ? (
        <p className="mt-1 text-slate-700">
          {publicEnv.NEXT_PUBLIC_APP_NAME} summarizes public notices for discovery only. Always
          verify final dates, fees, and eligibility on the official authority notification; the
          official notice prevails.
        </p>
      ) : null}
      <p className="mt-2 text-xs text-slate-700">
        Spot an outdated date or broken official link?{' '}
        <Link
          href={reportHref}
          className="font-semibold text-blue-800 underline underline-offset-2 hover:text-blue-950"
        >
          Report a correction
        </Link>
        .
      </p>
    </aside>
  );
}

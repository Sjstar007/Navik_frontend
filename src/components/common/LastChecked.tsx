import { formatIstDateTime } from '@/lib/formatters';

interface LastCheckedProps {
  machineCheckedAt?: string | null;
  humanVerifiedAt?: string | null;
  inline?: boolean;
}

export function LastChecked({
  machineCheckedAt,
  humanVerifiedAt,
  inline = false,
}: LastCheckedProps) {
  const machineLabel = formatIstDateTime(machineCheckedAt) ?? 'Not recorded';
  const humanLabel = formatIstDateTime(humanVerifiedAt) ?? 'Pending human verification';

  if (inline) {
    return (
      <p className="text-xs text-ink-muted">
        <span>Human verified: {humanLabel}</span>
        {machineCheckedAt ? <span> &middot; Last checked: {machineLabel}</span> : null}
      </p>
    );
  }

  return (
    <dl className="grid gap-3 border-t border-hairline pt-4 text-xs text-ink-secondary sm:grid-cols-2">
      <div className="rounded-lg bg-subtle px-3.5 py-2.5">
        <dt className="font-semibold text-ink-secondary">Last human verified</dt>
        <dd className="tabular-nums mt-0.5 text-ink">{humanLabel}</dd>
      </div>
      <div className="rounded-lg bg-subtle px-3.5 py-2.5">
        <dt className="font-semibold text-ink-secondary">Last machine checked</dt>
        <dd className="tabular-nums mt-0.5 text-ink">{machineLabel}</dd>
      </div>
    </dl>
  );
}

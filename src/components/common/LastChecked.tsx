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
      <p className="text-xs text-slate-600">
        <span>Human verified: {humanLabel}</span>
        {machineCheckedAt ? <span> &middot; Last checked: {machineLabel}</span> : null}
      </p>
    );
  }

  return (
    <dl className="grid gap-2 text-xs text-slate-700 sm:grid-cols-2">
      <div className="rounded-md bg-slate-50 px-3 py-2">
        <dt className="font-semibold text-slate-800">Last human verified</dt>
        <dd className="mt-0.5">{humanLabel}</dd>
      </div>
      <div className="rounded-md bg-slate-50 px-3 py-2">
        <dt className="font-semibold text-slate-800">Last machine checked</dt>
        <dd className="mt-0.5">{machineLabel}</dd>
      </div>
    </dl>
  );
}

import { getLifecycleStatusMeta } from '@/lib/formatters';
import type { LifecycleStatus } from '@/types/opportunity';

interface StatusBadgeProps {
  status: LifecycleStatus;
}

const TONE_CLASSES: Record<string, string> = {
  open: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  info: 'border-blue-300 bg-blue-50 text-blue-900',
  warning: 'border-amber-300 bg-amber-50 text-amber-950',
  danger: 'border-rose-300 bg-rose-50 text-rose-900',
  neutral: 'border-slate-300 bg-slate-100 text-slate-800',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const meta = getLifecycleStatusMeta(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONE_CLASSES[meta.tone]}`}
    >
      <span aria-hidden="true">{meta.symbol}</span>
      <span>{meta.label}</span>
    </span>
  );
}

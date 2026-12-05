import { getLifecycleStatusMeta } from '@/lib/formatters';
import type { LifecycleStatus } from '@/types/opportunity';

interface StatusBadgeProps {
  status: LifecycleStatus;
}

const TONE_CLASSES: Record<string, string> = {
  open: 'border-emerald-300/80 bg-emerald-50/75 text-emerald-950',
  info: 'border-ember/30 bg-[#FDECE4]/70 text-ink',
  warning: 'border-amber-300/80 bg-amber-50/75 text-amber-950',
  danger: 'border-rose-300/80 bg-rose-50/75 text-rose-950',
  neutral: 'border-hairline bg-subtle text-ink-secondary',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const meta = getLifecycleStatusMeta(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-tight ${TONE_CLASSES[meta.tone]}`}
    >
      <span aria-hidden="true" className="text-[10px]">
        {meta.symbol}
      </span>
      <span>{meta.label}</span>
    </span>
  );
}

import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { getConfidenceMeta } from '@/lib/formatters';
import type { ConfidenceStatus } from '@/types/opportunity';

interface VerificationLabelProps {
  confidence: ConfidenceStatus;
  isTentative: boolean;
  compact?: boolean;
}

export function VerificationLabel({
  confidence,
  isTentative,
  compact = false,
}: VerificationLabelProps) {
  const meta = getConfidenceMeta(confidence, isTentative);

  if (meta.tone === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-teal-200/80 bg-teal-50/60 px-2 py-0.5 text-[11px] font-medium text-teal-900">
        <CheckCircle2 className="h-3 w-3 shrink-0 text-teal-700" aria-hidden="true" />
        <span>{compact ? 'Confirmed' : meta.label}</span>
      </span>
    );
  }

  if (meta.tone === 'tentative') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-amber-300/70 bg-amber-50/70 px-2 py-0.5 text-[11px] font-medium text-amber-950">
        <Clock className="h-3 w-3 shrink-0 text-amber-700" aria-hidden="true" />
        <span>{compact ? 'Tentative' : meta.label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-hairline bg-subtle px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
      <AlertTriangle className="h-3 w-3 shrink-0 text-ink-muted" aria-hidden="true" />
      <span>{compact ? 'Reviewing' : meta.label}</span>
    </span>
  );
}

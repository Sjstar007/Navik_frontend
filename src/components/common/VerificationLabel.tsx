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
      <span className="inline-flex items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-900">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{compact ? 'Confirmed' : meta.label}</span>
      </span>
    );
  }

  if (meta.tone === 'tentative') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-950">
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{compact ? 'Tentative' : meta.label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-800">
      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{compact ? 'Reviewing' : meta.label}</span>
    </span>
  );
}

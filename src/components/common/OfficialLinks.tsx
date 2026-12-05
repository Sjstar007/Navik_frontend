import { ExternalLink, ShieldCheck } from 'lucide-react';
import { extractHostname } from '@/lib/formatters';

interface OfficialSourceLinkProps {
  url: string;
  label?: string;
}

export function OfficialSourceLink({ url, label }: OfficialSourceLinkProps) {
  const domain = extractHostname(url);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-control bg-card px-3.5 py-2 text-sm font-medium text-ink shadow-2xs transition-colors hover:border-teal-700/50 hover:bg-teal-50/50"
    >
      <ShieldCheck className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
      <span>{label ?? `Official source (${domain})`}</span>
      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
      <span className="visually-hidden">(opens official external website in a new tab)</span>
    </a>
  );
}

interface OfficialActionButtonProps {
  url: string;
  label?: string | null;
}

export function OfficialActionButton({ url, label }: OfficialActionButtonProps) {
  const domain = extractHostname(url);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg bg-[#0f766e] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#115e59]"
    >
      <span>{label || 'Go to Official Website'}</span>
      <span className="rounded bg-black/20 px-2 py-0.5 text-[11px] font-normal text-teal-50">
        {domain}
      </span>
      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="visually-hidden">(opens official external website in a new tab)</span>
    </a>
  );
}

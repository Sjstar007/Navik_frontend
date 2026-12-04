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
      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-teal-700 bg-teal-50 px-3.5 py-2 text-sm font-semibold text-teal-950 transition-colors hover:bg-teal-100"
    >
      <ShieldCheck className="h-4 w-4 shrink-0 text-teal-800" aria-hidden="true" />
      <span>{label ?? `Official source (${domain})`}</span>
      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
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
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-900"
    >
      <span>{label || 'Go to Official Website'}</span>
      <span className="rounded bg-teal-950/50 px-2 py-0.5 text-xs font-normal text-teal-100">
        {domain}
      </span>
      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="visually-hidden">(opens official external website in a new tab)</span>
    </a>
  );
}

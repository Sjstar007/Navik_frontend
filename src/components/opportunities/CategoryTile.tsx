import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface CategoryTileProps {
  href: string;
  title: string;
  description: string;
  tag?: string;
}

export function CategoryTile({ href, title, description, tag }: CategoryTileProps) {
  return (
    <Link
      href={href}
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-blue-400 hover:bg-blue-50/30"
    >
      <div>
        {tag ? (
          <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-700">
            {tag}
          </span>
        ) : null}
        <h3 className="mt-2 text-base font-bold text-slate-900 group-hover:text-blue-800">
          {title}
        </h3>
        <p className="mt-1.5 text-sm text-slate-600">{description}</p>
      </div>
      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-800">
        <span>Explore</span>
        <ArrowRight
          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

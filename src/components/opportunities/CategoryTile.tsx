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
      className="group flex flex-col justify-between rounded-xl border border-hairline bg-card p-5 transition-all duration-150 hover:border-ember/45 hover:shadow-[0_10px_28px_rgba(31,27,22,0.06)]"
    >
      <div>
        {tag ? (
          <span className="inline-block rounded-md bg-raised px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-secondary">
            {tag}
          </span>
        ) : null}
        <h3 className="mt-2.5 text-sm font-semibold text-ink transition-colors group-hover:text-ember-text sm:text-base">
          {title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-secondary sm:text-sm">{description}</p>
      </div>
      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ember-text">
        <span>Explore</span>
        <ArrowRight
          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

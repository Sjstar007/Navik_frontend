'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { translate, type Locale } from '@/lib/localization';
import { Menu, X } from 'lucide-react';

export interface NavLinkItem {
  href: string;
  label: string;
}

interface MobileNavProps {
  links: NavLinkItem[];
  appName: string;
  locale?: Locale;
}

export function MobileNav({ links, appName, locale = 'en' }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Close drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const handleClose = () => {
    setIsOpen(false);
    openBtnRef.current?.focus();
  };

  return (
    <div className="lg:hidden">
      <button
        ref={openBtnRef}
        type="button"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-controls="mobile-nav-dialog"
        className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg border border-control bg-card px-3 text-sm font-medium text-ink hover:bg-subtle"
      >
        <Menu className="h-4 w-4" aria-hidden="true" />
        <span>{translate(locale, 'Menu')}</span>
      </button>

      <dialog
        ref={dialogRef}
        id="mobile-nav-dialog"
        aria-label={locale === 'hi' ? `${appName} नेविगेशन मेनू` : `${appName} navigation menu`}
        onCancel={(event) => {
          event.preventDefault();
          handleClose();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            handleClose();
          }
        }}
        className="navik-dialog fixed inset-0 h-dvh w-dvw"
      >
        <div className="ml-auto flex h-full w-full max-w-xs flex-col border-l border-hairline bg-card shadow-xl">
          <div className="flex items-center justify-between border-b border-hairline px-4 py-3.5">
            <span className="inline-flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/avsarpath.png"
                alt={appName}
                width={104}
                height={40}
                className="h-8 w-auto object-contain"
              />
            </span>
            <button
              type="button"
              onClick={handleClose}
              aria-label={translate(locale, 'Close navigation menu')}
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-hairline text-ink-secondary hover:bg-subtle"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label={translate(locale, 'Mobile navigation')}
            className="flex-1 overflow-y-auto px-3 py-4"
          >
            <ul className="space-y-1">
              {links.map((link) => {
                const isCurrent =
                  link.href === '/'
                    ? pathname === '/' || pathname === '/opportunities'
                    : pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={() => setIsOpen(false)}
                      className={`flex min-h-11 items-center rounded-lg px-3 py-2 text-sm transition-colors ${
                        isCurrent
                          ? 'border-l-2 border-ember bg-raised font-semibold text-ink'
                          : 'font-medium text-ink-secondary hover:bg-subtle hover:text-ink'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 border-t border-hairline pt-4">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Trust &amp; Help
              </p>
              <ul className="mt-2 space-y-1">
                <li>
                  <Link
                    href="/how-we-verify"
                    onClick={() => setIsOpen(false)}
                    className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-ink-secondary hover:bg-subtle hover:text-ink"
                  >
                    How We Verify
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    onClick={() => setIsOpen(false)}
                    className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-ink-secondary hover:bg-subtle hover:text-ink"
                  >
                    Report a Correction
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>
      </dialog>
    </div>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

export interface NavLinkItem {
  href: string;
  label: string;
}

interface MobileNavProps {
  links: NavLinkItem[];
  appName: string;
}

export function MobileNav({ links, appName }: MobileNavProps) {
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
        aria-controls="mobile-nav-dialog"
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 hover:bg-slate-50"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
        <span>Menu</span>
      </button>

      <dialog
        ref={dialogRef}
        id="mobile-nav-dialog"
        aria-label={`${appName} navigation menu`}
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
        <div className="ml-auto flex h-full w-full max-w-xs flex-col bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
            <span className="text-base font-bold text-slate-900">{appName}</span>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close navigation menu"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto px-3 py-4">
            <ul className="space-y-1">
              {links.map((link) => {
                const isCurrent =
                  link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={() => setIsOpen(false)}
                      className={`flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isCurrent
                          ? 'border-l-4 border-blue-700 bg-blue-50 font-semibold text-blue-900'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 border-t border-slate-200 pt-4">
              <p className="px-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Trust &amp; Help
              </p>
              <ul className="mt-2 space-y-1">
                <li>
                  <Link
                    href="/how-we-verify"
                    onClick={() => setIsOpen(false)}
                    className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    How We Verify
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    onClick={() => setIsOpen(false)}
                    className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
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

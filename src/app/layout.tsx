import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { publicEnv } from '@/lib/env';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: {
    default: `${publicEnv.NEXT_PUBLIC_APP_NAME} — Independent Public Opportunity Discovery`,
    template: `%s | ${publicEnv.NEXT_PUBLIC_APP_NAME}`,
  },
  description:
    'Independent Indian public-opportunity discovery platform for jobs, exams, results, admit cards, scholarships, and schemes with traceable official sources.',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased">
        <a href="#main-heading" className="skip-link visually-hidden">
          Skip to main content
        </a>

        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold tracking-tight text-slate-900">
                {publicEnv.NEXT_PUBLIC_APP_NAME}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                Independent Platform
              </span>
            </div>
            <p className="hidden text-xs text-slate-600 sm:block">
              Not a government website &middot; Official notices prevail
            </p>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-5xl px-4 py-6 text-xs text-slate-600">
            <p>
              <strong>{publicEnv.NEXT_PUBLIC_APP_NAME}</strong> is an independent information
              platform and is not affiliated with any government authority. Always verify details on
              the official authority website.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}

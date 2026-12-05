import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AppHeader } from '@/components/layout/AppHeader';
import { Footer } from '@/components/layout/Footer';
import { publicEnv } from '@/lib/env';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: {
    default: `${publicEnv.NEXT_PUBLIC_APP_NAME} — Independent Public Opportunity Discovery`,
    template: `%s | ${publicEnv.NEXT_PUBLIC_APP_NAME}`,
  },
  description:
    'Discover verified Indian government jobs, competitive exams, admit cards, answer keys, results, scholarships, admissions, courses, and schemes with traceable official sources.',
  openGraph: {
    type: 'website',
    siteName: publicEnv.NEXT_PUBLIC_APP_NAME,
    title: `${publicEnv.NEXT_PUBLIC_APP_NAME} — Independent Public Opportunity Discovery`,
    description:
      'Independent Indian public-opportunity discovery platform with traceable official sources and clear verification status.',
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <a href="#main-heading" className="skip-link visually-hidden">
          Skip to main content
        </a>

        <AppHeader />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}

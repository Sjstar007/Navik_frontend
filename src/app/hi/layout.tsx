import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  openGraph: { locale: 'hi_IN' },
};

export default function HindiLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}

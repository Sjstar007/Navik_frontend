import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  openGraph: { locale: 'hi_IN' },
};

export default function HindiLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}

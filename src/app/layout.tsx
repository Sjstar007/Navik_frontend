import type { Metadata } from 'next';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { publicEnv } from '@/lib/env';
import './globals.css';

const defaultTitle = `Sarkari Jobs 2026 | Govt Jobs, Exams, Results - ${publicEnv.NEXT_PUBLIC_APP_NAME}`;
const defaultDescription = `Sarkari jobs, government exams, admit cards, answer keys, and official results on ${publicEnv.NEXT_PUBLIC_APP_NAME}.com — verified notices and direct official links across India.`;

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: {
    default: defaultTitle,
    template: `%s - ${publicEnv.NEXT_PUBLIC_APP_NAME}`,
  },
  description: defaultDescription,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
      { url: '/icon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: publicEnv.NEXT_PUBLIC_APP_NAME,
    title: defaultTitle,
    description: defaultDescription,
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description: defaultDescription,
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const umamiWebsiteId = publicEnv.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  const clarityProjectId = publicEnv.NEXT_PUBLIC_CLARITY_PROJECT_ID;
  const umamiId = process.env.NEXT_PUBLIC_UMAMI_ID;

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <SiteFrame>{children}</SiteFrame>
        {clarityProjectId ? (
          <Script id="microsoft-clarity" strategy="lazyOnload">
            {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(clarityProjectId)});`}
          </Script>
        ) : null}

        {umamiId ? <Script defer src="https://cloud.umami.is/script.js" data-website-id={JSON.stringify(umamiId)}></Script> : null}

        {umamiWebsiteId ? (
          <Script
            src={publicEnv.NEXT_PUBLIC_UMAMI_SCRIPT_URL}
            data-website-id={umamiWebsiteId}
            strategy="lazyOnload"
          />
        ) : null}
      </body>
    </html>
  );
}

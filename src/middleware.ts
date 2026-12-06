import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/vault' || pathname.startsWith('/vault/')) {
    const configuredSlug = process.env.ADMIN_PORTAL_SLUG?.trim();
    const segments = pathname.split('/').filter(Boolean); // ['vault', gate, ...]
    if (!configuredSlug || segments.length !== 2 || segments[1] !== configuredSlug) {
      const response = NextResponse.rewrite(new URL('/__vault-not-found', request.url), {
        status: 404,
      });
      response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
      response.headers.set('Cache-Control', 'no-store, private, max-age=0');
      response.headers.set('Referrer-Policy', 'no-referrer');
      return response;
    }
  }

  const response = NextResponse.next();

  if (pathname.startsWith('/vault') || pathname.startsWith('/api/admin')) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('Cache-Control', 'no-store, private, max-age=0');
    response.headers.set('Referrer-Policy', 'no-referrer');
  }

  return response;
}

export const config = {
  matcher: ['/vault', '/vault/:path*', '/api/admin/:path*'],
};

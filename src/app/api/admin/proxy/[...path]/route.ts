import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getBackendAdminApiBase, readAdminSessionFromCookies } from '@/lib/admin-session';

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const session = await readAdminSessionFromCookies();
  if (!session) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Admin session missing or expired.' } },
      { status: 401 },
    );
  }

  const { path } = await context.params;
  const safePath = path.map((segment) => encodeURIComponent(segment)).join('/');
  const search = request.nextUrl.search;
  const targetUrl = `${getBackendAdminApiBase()}/${safePath}${search}`;

  const method = request.method;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${session.token}`,
  };

  let body: string | undefined;
  if (method !== 'GET' && method !== 'HEAD') {
    const contentType = request.headers.get('content-type');
    if (contentType) {
      headers['Content-Type'] = contentType;
    }
    body = await request.text();
  }

  const upstream = await fetch(targetUrl, {
    method,
    headers,
    body,
    cache: 'no-store',
  });

  const respContentType = upstream.headers.get('content-type') ?? 'application/json';
  const payload = await upstream.text();

  const outHeaders = new Headers();
  outHeaders.set('Content-Type', respContentType);
  outHeaders.set('Cache-Control', 'no-store');
  const disposition = upstream.headers.get('content-disposition');
  if (disposition) {
    outHeaders.set('Content-Disposition', disposition);
  }

  return new NextResponse(payload, {
    status: upstream.status,
    headers: outHeaders,
  });
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}

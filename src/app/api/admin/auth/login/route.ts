import { NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  getBackendAdminApiBase,
  getServerAdminSlug,
  sealAdminSession,
} from '@/lib/admin-session';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      gate?: string;
    };

    const configuredSlug = getServerAdminSlug();
    if (!configuredSlug || body.gate !== configuredSlug) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Not found' } },
        { status: 404 },
      );
    }

    const upstream = await fetch(`${getBackendAdminApiBase()}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: body.email ?? '',
        password: body.password ?? '',
      }),
      cache: 'no-store',
    });

    const data = (await upstream.json()) as {
      data?: { token: string; user: { id: string; email: string; role: string } };
      error?: { code: string; message: string };
    };

    if (!upstream.ok || !data.data?.token) {
      return NextResponse.json(data, { status: upstream.status || 401 });
    }

    const sealed = sealAdminSession({
      token: data.data.token,
      user: data.data.user,
    });

    const response = NextResponse.json({ data: { user: data.data.user } }, { status: 200 });
    response.cookies.set(ADMIN_SESSION_COOKIE, sealed, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: 'LOGIN_ERROR',
          message: error instanceof Error ? error.message : 'Unable to sign in right now.',
        },
      },
      { status: 500 },
    );
  }
}

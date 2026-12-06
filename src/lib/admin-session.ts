import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from './env';

export const ADMIN_SESSION_COOKIE = 'navik_admin_sess';

export interface SealedAdminSession {
  token: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
  exp: number;
}

export function getServerAdminSlug(): string | null {
  const slug = process.env.ADMIN_PORTAL_SLUG?.trim();
  return slug && slug.length >= 6 ? slug : null;
}

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === 'test') {
    return 'navik-frontend-test-session-secret-key';
  }
  return null;
}

export function sealAdminSession(payload: Omit<SealedAdminSession, 'exp'>): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error('ADMIN_SESSION_SECRET is not configured on the Next.js server.');
  }
  const fullPayload: SealedAdminSession = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12,
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function unsealAdminSession(rawCookie: string | undefined): SealedAdminSession | null {
  if (!rawCookie) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const parts = rawCookie.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  try {
    const expected = crypto.createHmac('sha256', secret).update(body).digest();
    const actual = Buffer.from(sig, 'base64url');
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      return null;
    }
    const parsed = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8'),
    ) as SealedAdminSession;
    if (!parsed.token || !parsed.user?.email || parsed.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function readAdminSessionFromCookies(): Promise<SealedAdminSession | null> {
  const store = await cookies();
  return unsealAdminSession(store.get(ADMIN_SESSION_COOKIE)?.value);
}

export function getBackendAdminApiBase(): string {
  return `${getApiBaseUrl().replace(/\/+$/, '')}/admin`;
}

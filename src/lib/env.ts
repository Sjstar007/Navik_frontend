import { z } from 'zod';

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default('AvsarPath'),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('https://avsarpath.com'),
  NEXT_PUBLIC_API_BASE_URL: z.string().url().default('http://localhost:4000/api/v1'),
  NEXT_PUBLIC_TIMEZONE: z.string().min(1).default('Asia/Kolkata'),
  NEXT_PUBLIC_UMAMI_WEBSITE_ID: z.string().trim().optional(),
  NEXT_PUBLIC_UMAMI_SCRIPT_URL: z.string().url().default('https://cloud.umami.is/script.js'),
  NEXT_PUBLIC_CLARITY_PROJECT_ID: z.string().trim().default('sjv9csrk1o'),
  NEXT_PUBLIC_USE_SAMPLE_DATA: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});

const resolvedUmamiWebsiteId =
  process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim() ||
  process.env.NEXT_PUBLIC_UMAMI_ID?.trim() ||
  undefined;

export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_TIMEZONE: process.env.NEXT_PUBLIC_TIMEZONE,
  NEXT_PUBLIC_UMAMI_WEBSITE_ID: resolvedUmamiWebsiteId,
  NEXT_PUBLIC_UMAMI_SCRIPT_URL: process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL,
  NEXT_PUBLIC_CLARITY_PROJECT_ID: process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID,
  NEXT_PUBLIC_USE_SAMPLE_DATA: process.env.NEXT_PUBLIC_USE_SAMPLE_DATA,
});

export function getApiBaseUrl(): string {
  if (typeof window === 'undefined' && process.env.API_INTERNAL_URL) {
    return process.env.API_INTERNAL_URL;
  }
  return publicEnv.NEXT_PUBLIC_API_BASE_URL;
}

export function isSamplePreviewEnabled(): boolean {
  const flag =
    process.env.NEXT_PUBLIC_USE_SAMPLE_DATA ?? String(publicEnv.NEXT_PUBLIC_USE_SAMPLE_DATA);
  return process.env.NODE_ENV !== 'production' && flag === 'true';
}

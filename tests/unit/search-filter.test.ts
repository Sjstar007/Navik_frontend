import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as apiClient from '@/lib/api-client';
import { fetchOpportunities } from '@/lib/opportunities-service';

describe('Sample Fallback Search & Abbreviation Filtering', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_USE_SAMPLE_DATA', 'true');
    vi.spyOn(apiClient, 'apiFetch').mockRejectedValue(new Error('Offline in unit test'));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('searching "IBPS" matches only IBPS records and does not false-match "portal"', async () => {
    const result = await fetchOpportunities({ q: 'IBPS' });
    expect(result.isSampleData).toBe(true);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.authoritySlug).toBe('ibps');
  });

  it('searching "SSC" excludes state commissions with similar names', async () => {
    const result = await fetchOpportunities({ q: 'SSC' });
    expect(result.items.map((item) => item.authoritySlug)).toEqual(['ssc']);
  });

  it('searching "SSC CGL" narrows to SSC CGL sample record', async () => {
    const result = await fetchOpportunities({ q: 'SSC CGL' });
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.slug).toBe('sample-ssc-cgl-examination-preview');
  });
});

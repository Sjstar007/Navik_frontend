import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import HomePage from '@/app/page';
import { publicEnv } from '@/lib/env';

vi.mock('@/lib/opportunities-service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/opportunities-service')>();
  return {
    ...actual,
    fetchOpportunities: vi.fn().mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      pageSize: 4,
      totalPages: 1,
      isSampleData: false,
    }),
    fetchUpcomingEvents: vi.fn().mockResolvedValue([]),
    fetchAuthorities: vi.fn().mockResolvedValue([]),
  };
});

describe('Navik Frontend HomePage', () => {
  it('loads default public environment settings for Navik', () => {
    expect(publicEnv.NEXT_PUBLIC_APP_NAME).toBe('Navik');
    expect(publicEnv.NEXT_PUBLIC_TIMEZONE).toBe('Asia/Kolkata');
  });

  it('renders the Phase 1 home page with search, pilot hubs, and disclaimer', async () => {
    const pageUi = await HomePage();
    render(pageUi);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Find verified public opportunities\. Apply only on official portals\./i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('search')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Browse Pilot Job Hubs/i })).toBeInTheDocument();
    expect(screen.getByText(/Independent information platform/i)).toBeInTheDocument();
  });
});

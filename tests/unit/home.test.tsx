import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import HomePage from '@/app/discover/page';
import { publicEnv } from '@/lib/env';
import { SAMPLE_OPPORTUNITIES } from '@/lib/sample-data';

vi.mock('@/lib/opportunities-service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/opportunities-service')>();
  const getMockResult = () => ({
    items: SAMPLE_OPPORTUNITIES,
    total: SAMPLE_OPPORTUNITIES.length,
    page: 1,
    pageSize: 50,
    totalPages: 1,
    isSampleData: false,
  });
  return {
    ...actual,
    fetchOpportunities: vi.fn().mockImplementation(async () => getMockResult()),
    fetchAllPublishedOpportunities: vi.fn().mockImplementation(async () => getMockResult()),
    fetchUpcomingEvents: vi.fn().mockResolvedValue([]),
    fetchAuthorities: vi.fn().mockResolvedValue([]),
    fetchActiveCampaigns: vi.fn().mockResolvedValue([]),
  };
});

describe('AvsarPath Frontend HomePage', () => {
  it('loads default public environment settings for AvsarPath', () => {
    expect(publicEnv.NEXT_PUBLIC_APP_NAME).toBe('AvsarPath');
    expect(publicEnv.NEXT_PUBLIC_TIMEZONE).toBe('Asia/Kolkata');
  });

  it('renders the Stitch hero and routes sub-categories to filtered opportunities', async () => {
    render(await HomePage());
    expect(
      screen.getByRole('heading', { level: 1, name: /Verified government opportunities/i }),
    ).toBeInTheDocument();
    const search = screen.getByRole('search', { name: '' });
    expect(search).toHaveAttribute('action', '/search');
    expect(
      screen.getByRole('heading', { name: /Browse Categories & Sub-Categories/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'SSC' }));
    expect(screen.getByRole('link', { name: 'Graduate Level' })).toHaveAttribute(
      'href',
      '/opportunities?sub=graduate-level',
    );
    expect(
      screen.queryByRole('heading', { name: 'Railways & Public Transport' }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset all filters' }));
    expect(
      screen.getByRole('heading', { name: 'Railways & Public Transport' }),
    ).toBeInTheDocument();
  });
});

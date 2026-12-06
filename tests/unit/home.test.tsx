import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import HomePage from '@/app/page';
import { publicEnv } from '@/lib/env';
import { SAMPLE_OPPORTUNITIES } from '@/lib/sample-data';

vi.mock('@/lib/opportunities-service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/opportunities-service')>();
  return {
    ...actual,
    fetchOpportunities: vi.fn().mockImplementation(async () => ({
      items: SAMPLE_OPPORTUNITIES,
      total: SAMPLE_OPPORTUNITIES.length,
      page: 1,
      pageSize: 50,
      totalPages: 1,
      isSampleData: false,
    })),
    fetchUpcomingEvents: vi.fn().mockResolvedValue([]),
    fetchAuthorities: vi.fn().mockResolvedValue([]),
    fetchActiveCampaigns: vi.fn().mockResolvedValue([]),
  };
});

describe('Navik Frontend HomePage', () => {
  it('loads default public environment settings for Navik', () => {
    expect(publicEnv.NEXT_PUBLIC_APP_NAME).toBe('Navik');
    expect(publicEnv.NEXT_PUBLIC_TIMEZONE).toBe('Asia/Kolkata');
  });

  it('renders the focused Exam Discovery homepage with search, categories, and disclaimer', async () => {
    const pageUi = await HomePage();
    render(pageUi);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Find verified exam details\. Apply only on official portals\./i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('search')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Select Your Exam/i })).toBeInTheDocument();
    expect(screen.getByText(/Independent information platform/i)).toBeInTheDocument();

    // Verify category tab interaction filters exam cards without crashing
    const policeTab = screen.getByRole('tab', { name: /Police & Recruitment/i });
    fireEvent.click(policeTab);
    expect(policeTab).toHaveAttribute('aria-selected', 'true');

    // Verify instant keyword filtering works
    const filterInput = screen.getByLabelText(/Filter exams by title or authority/i);
    fireEvent.change(filterInput, { target: { value: 'nonexistent-exam-xyz' } });
    expect(screen.getByText(/No matching exams found/i)).toBeInTheDocument();
  });
});

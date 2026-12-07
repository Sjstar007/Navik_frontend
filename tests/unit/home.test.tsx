import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import HomePage from '@/app/page';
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

  it('renders the focused Exam Discovery homepage with hero search, with categories, HotTopicsCarousel, and disclaimer', async () => {
    const pageUi = await HomePage({ searchParams: Promise.resolve({}) });
    render(pageUi);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Sarkari Jobs, Government Exams & Results — Verified from Official Notices/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search Exams' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Select Your Exam/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^All India/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Rajasthan/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Madhya Pradesh/i })).not.toBeInTheDocument();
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

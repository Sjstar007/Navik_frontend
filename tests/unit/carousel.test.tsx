import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { HotTopicsCarousel } from '@/components/opportunities/HotTopicsCarousel';
import { SponsoredCarousel } from '@/components/opportunities/SponsoredCarousel';
import { SAMPLE_OPPORTUNITIES } from '@/lib/sample-data';

beforeAll(() => {
  if (!HTMLElement.prototype.scrollTo) {
    HTMLElement.prototype.scrollTo = vi.fn();
  }
  if (!window.matchMedia) {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  }
});

describe('Accessible Carousels', () => {
  it('renders HotTopicsCarousel with WAI-ARIA carousel landmarks and controls', () => {
    render(<HotTopicsCarousel items={SAMPLE_OPPORTUNITIES} />);

    const carousel = screen.getByRole('region', { name: /Hot Topics/i });
    expect(carousel).toHaveAttribute('aria-roledescription', 'carousel');

    const slides = screen.getAllByRole('group', { hidden: false }).filter((el) => {
      return el.getAttribute('aria-roledescription') === 'slide';
    });
    expect(slides.length).toBe(SAMPLE_OPPORTUNITIES.length);

    const nextBtn = screen.getByRole('button', { name: /Next Hot Topics slide/i });
    fireEvent.click(nextBtn);

    const status = screen.getByRole('status');
    expect(status.textContent).toMatch(/Showing 2 of/i);
  });

  it('renders SponsoredCarousel with explicit Advertisement and Sponsored labels', () => {
    render(
      <SponsoredCarousel
        campaigns={[
          {
            id: 'c1',
            title: 'Mock Test Pack',
            sponsorName: 'EduPartner',
            description: 'Bilingual mock series.',
            ctaLabel: 'Open',
            destinationUrl: 'https://example.org/pack',
            categoryTag: 'Tests',
            targetCategory: null,
            placement: 'HOMEPAGE_SPONSORED',
            disclosure: 'Sponsored',
          },
          {
            id: 'c2',
            title: 'PYQ Digest',
            sponsorName: 'StudyDesk',
            description: 'Archive digest.',
            ctaLabel: 'View',
            destinationUrl: 'https://example.org/pyq',
            categoryTag: 'Books',
            targetCategory: null,
            placement: 'HOMEPAGE_SPONSORED',
            disclosure: 'Sponsored',
          },
        ]}
      />,
    );

    expect(screen.getByRole('heading', { name: /Partner Resources & Ads/i })).toBeInTheDocument();
    expect(screen.getAllByText('Sponsored').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Advertisement').length).toBeGreaterThanOrEqual(2);
    expect(
      screen.getByText(/never influence AvsarPath editorial ranking or verification status/i),
    ).toBeInTheDocument();

    const firstMarker = screen.getByRole('button', { name: /Go to slide 1 of/i });
    expect(firstMarker).toHaveAttribute('aria-current', 'true');
  });
});

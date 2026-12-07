import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { OfficialActionButton } from '@/components/common/OfficialLinks';
import { Footer } from '@/components/layout/Footer';
import { OpportunityCard } from '@/components/opportunities/OpportunityCard';
import { SAMPLE_OPPORTUNITIES } from '@/lib/sample-data';

describe('Opportunity & Navigation Components', () => {
  it('renders breadcrumbs with aria-current="page" on the final item', () => {
    render(
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Jobs', href: '/jobs' },
          { label: 'SSC', href: '/jobs/ssc' },
        ]}
      />,
    );

    const currentLink = screen.getByRole('link', { name: 'SSC' });
    expect(currentLink).toHaveAttribute('aria-current', 'page');
  });

  it('renders official external link safely with domain indicator', () => {
    render(<OfficialActionButton url="https://ssc.gov.in/" label="Apply on SSC Portal" />);

    const link = screen.getByRole('link', { name: /Apply on SSC Portal/i });
    expect(link).toHaveAttribute('href', 'https://ssc.gov.in/');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText('ssc.gov.in')).toBeInTheDocument();
  });

  it('renders null dates as Not stated in source on opportunity cards', () => {
    const tentativeSample = SAMPLE_OPPORTUNITIES[1]!;
    render(<OpportunityCard opportunity={tentativeSample} highlightQuery="IBPS" />);

    expect(screen.getByText(/Not stated in source/i)).toBeInTheDocument();
    expect(screen.getByText('Tentative')).toBeInTheDocument();
    expect(screen.getByText('Sample Preview')).toBeInTheDocument();
  });

  it('renders official Notice date visibly on opportunity cards when sourcePublishedAt is present', () => {
    const publishedSample = {
      ...SAMPLE_OPPORTUNITIES[0]!,
      sourcePublishedAt: '2026-12-01T00:00:00.000Z',
    };
    render(<OpportunityCard opportunity={publishedSample} />);

    expect(screen.getByText(/Notice date:/i)).toBeInTheDocument();
  });

  it('renders footer copyright notice with current year and brand domain', () => {
    render(<Footer />);
    const year = String(new Date().getFullYear());
    expect(
      screen.getByText(
        new RegExp(`© ${year} AvsarPath \\(AvsarPath\\.com\\)\\. All rights reserved\\.`, 'i'),
      ),
    ).toBeInTheDocument();
  });
});

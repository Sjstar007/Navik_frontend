import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HomePage from '@/app/page';
import { publicEnv } from '@/lib/env';

describe('Navik Frontend Foundation', () => {
  it('loads default public environment settings for Navik', () => {
    expect(publicEnv.NEXT_PUBLIC_APP_NAME).toBe('Navik');
    expect(publicEnv.NEXT_PUBLIC_TIMEZONE).toBe('Asia/Kolkata');
  });

  it('renders the baseline home page with independent-platform notice', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', { level: 1, name: /Navik — Public Opportunity Discovery/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/not a government website/i)).toBeInTheDocument();
  });
});

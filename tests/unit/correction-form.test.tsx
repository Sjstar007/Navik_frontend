import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CorrectionReportForm } from '@/components/forms/CorrectionReportForm';

describe('CorrectionReportForm', () => {
  it('shows accessible validation error when submitted with short description', async () => {
    render(<CorrectionReportForm defaultOpportunitySlug="sample-ssc-cgl-examination-preview" />);

    const textarea = screen.getByLabelText(/What needs to be corrected\?/i);
    fireEvent.change(textarea, { target: { value: 'too short' } });

    const submitButton = screen.getByRole('button', { name: /Submit Correction Report/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText(/Please describe the discrepancy in at least 15 characters/i),
      ).toBeInTheDocument();
    });
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
  });
});

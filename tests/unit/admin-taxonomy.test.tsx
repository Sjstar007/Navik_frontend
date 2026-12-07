import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { TaxonomyTab } from '@/components/admin/TaxonomyTab';

it('shows individual exams under their family with links for matched entries', () => {
  render(<TaxonomyTab />);
  const search = screen.getByRole('searchbox', { name: 'Search this category' });

  fireEvent.change(search, { target: { value: 'UPPSC RO ARO' } });
  const statePsc = screen.getByRole('region', { name: 'State PSC' });
  expect(within(statePsc).getByRole('link', { name: 'UPPSC RO ARO' })).toHaveAttribute(
    'href',
    expect.stringMatching(/^\/opportunities\//),
  );

  fireEvent.change(search, { target: { value: '' } });
  fireEvent.click(screen.getByRole('button', { name: /^SSC \d+$/ }));
  const ssc = screen.getByRole('region', { name: 'SSC' });
  expect(within(ssc).getByText('SSC CHSL')).toBeVisible();
  expect(within(ssc).queryByText('UPPSC RO ARO')).toBeNull();
});

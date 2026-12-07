import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { TaxonomyTab } from '@/components/admin/TaxonomyTab';
import { adminProxyFetch } from '@/components/admin/admin-types';

vi.mock('@/components/admin/admin-types', () => ({ adminProxyFetch: vi.fn() }));

it('finds published conducting bodies across pages by short name', async () => {
  vi.mocked(adminProxyFetch)
    .mockResolvedValueOnce({
      total: 2,
      totalPages: 2,
      items: [
        {
          id: '1',
          category: 'teaching',
          publicationStatus: 'PUBLISHED',
          authorityId: 'cbse',
          authorityName: 'Central Board of Secondary Education',
          authorityShortName: 'CBSE',
        },
      ],
    })
    .mockResolvedValueOnce({
      total: 2,
      totalPages: 2,
      items: [
        {
          id: '2',
          category: 'teaching',
          publicationStatus: 'PUBLISHED',
          authorityId: 'nta',
          authorityName: 'National Testing Agency',
          authorityShortName: 'NTA',
        },
      ],
    });

  render(<TaxonomyTab />);
  const search = await screen.findByRole('searchbox');
  fireEvent.change(search, { target: { value: 'NTA' } });
  const directory = screen.getByRole('region', { name: 'Taxonomy directory' });
  expect(within(directory).getByText('National Testing Agency')).toBeVisible();
  expect(within(directory).queryByText('Central Board of Secondary Education')).toBeNull();
  expect(adminProxyFetch).toHaveBeenNthCalledWith(
    2,
    'opportunities?publicationStatus=PUBLISHED&pageSize=100&page=2',
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  );
});

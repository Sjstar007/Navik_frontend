import { expect, test } from '@playwright/test';

test('visitor can browse from home to search and verification policy', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Find verified exam details',
  );
  await expect(page.getByText(/not a government website/i).first()).toBeVisible();

  await page.getByRole('link', { name: 'Search Exams', exact: true }).click();
  await expect(page).toHaveURL(/\/search$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Search Opportunities');

  await page.goto('/how-we-verify');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('How We Verify');
});

import { expect, test } from '@playwright/test';

test('home page renders Navik baseline and disclaimer', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Navik');
  await expect(page.getByText(/not a government website/i).first()).toBeVisible();
});

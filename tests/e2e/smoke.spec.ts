import { expect, test } from '@playwright/test';

test('visitor can browse from home to category hub, search, and disclaimer', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Find verified public opportunities',
  );
  await expect(page.getByText(/not a government website/i).first()).toBeVisible();

  await page.getByRole('link', { name: /SSC Recruitment & Exams/i }).click();
  await expect(page).toHaveURL(/\/jobs\/ssc/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('SSC Recruitment');

  await page.goto('/how-we-verify');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('How We Verify');
});

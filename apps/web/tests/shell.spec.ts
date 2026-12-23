import { test, expect } from '@playwright/test';

test('renders M0 engineering shell home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Ingredient Checker 2.0' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeAttached();
});

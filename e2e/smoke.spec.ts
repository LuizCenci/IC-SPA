import { test, expect } from '@playwright/test';

test('página inicial carrega com o nome do produto', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveTitle(/RotaCerta/);
  await expect(page.getByRole('heading', { level: 1, name: 'RotaCerta' })).toBeVisible();
});

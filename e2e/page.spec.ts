import { expect, test } from '@playwright/test';
import pkg from '../package.json' with { type: 'json' };
import { formatVersion } from '../src/version';

const version = formatVersion(pkg.version, process.env.GITHUB_SHA);

test('shows the version that was built', async ({ page }) => {
  // The query string skips a cached copy, and Pages can take a moment to switch over.
  await expect(async () => {
    await page.goto(`./?check=${Date.now()}`);
    await expect(page.getByTestId('version')).toHaveText(version, { timeout: 1_000 });
  }).toPass({ timeout: process.env.BASE_URL ? 120_000 : 10_000 });
});

test('does not scroll sideways', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fighturion');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test('is in English', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByText('AD 270', { exact: true })).toBeVisible();
});

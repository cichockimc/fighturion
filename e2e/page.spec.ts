import { expect, test, type Page } from '@playwright/test';
import { openPage } from './open-page';

const sidewaysOverflow = (page: Page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

test('shows the version that was built', async ({ page }) => {
  await openPage(page);
  await expect(page.getByTestId('version')).toBeVisible();
});

test('does not scroll sideways', async ({ page }) => {
  await openPage(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fighturion');
  expect(await sidewaysOverflow(page)).toBe(0);
});

test('does not scroll sideways with large default text', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: 32 } });
  await openPage(page);
  // Proves that the larger setting reached the page.
  await expect(page.locator('html')).toHaveCSS('font-size', '32px');
  expect(await sidewaysOverflow(page)).toBe(0);
});

test('is in English', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByText('AD 270', { exact: true })).toBeVisible();
});

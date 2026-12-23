import { expect, type Page } from '@playwright/test';
import pkg from '../package.json' with { type: 'json' };
import { formatVersion } from '../src/version';

const version = formatVersion(pkg.version, process.env.GITHUB_SHA);

/**
 * Opens the page and returns once it shows the build under test. Every page test starts here:
 * a bare URL can return an older, cached build, and Pages can take a moment to switch over.
 */
export async function openPage(page: Page): Promise<void> {
  await expect(async () => {
    await page.goto(`./?check=${Date.now()}`);
    await expect(page.getByTestId('version')).toHaveText(version, { timeout: 1_000 });
  }).toPass({ timeout: process.env.BASE_URL ? 120_000 : 10_000 });
}

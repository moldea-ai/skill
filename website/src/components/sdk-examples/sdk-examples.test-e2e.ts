import { expect, test } from '@playwright/test';
import { DEFAULT_BASE_PATH, withBase } from '@moldea.ai/website-ui/site';

const basePath = process.env['BASE_PATH'] ?? DEFAULT_BASE_PATH;
const homepage = withBase('/', basePath);

test.use({ hasTouch: true });

for (const width of [320, 375, 1440]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`keeps the SDK grid stable while scripts load at ${width}px in ${colorScheme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      let releaseScripts!: () => void;
      const scriptsReady = new Promise<void>((resolve) => {
        releaseScripts = resolve;
      });
      await page.route('**/*', async (route) => {
        if (route.request().resourceType() === 'script') await scriptsReady;
        await route.continue();
      });
      const list = page.getByRole('list', { name: 'SDKs', exact: true });
      const section = page.getByRole('region', {
        name: 'Works with the SDK you already use.',
        exact: true,
      });
      let initialHeight: number;
      const initialCount = width >= 1280 ? 9 : 3;
      try {
        await page.goto(homepage, { waitUntil: 'commit' });
        await expect(list).toHaveCSS('display', 'grid');
        await expect(list.getByRole('listitem')).toHaveCount(initialCount);
        await page.evaluate(() => document.fonts.ready);
        initialHeight = (await section.boundingBox())!.height;
      } finally {
        releaseScripts();
        await page.waitForLoadState('load');
        await page.unrouteAll({ behavior: 'wait' });
      }
      await expect(list.getByRole('listitem')).toHaveCount(initialCount);
      expect((await section.boundingBox())!.height).toBeCloseTo(initialHeight, 0);
      const loadMore = section.getByRole('button', { name: 'Load more SDKs', exact: true });
      expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
      const bounds = (await loadMore.boundingBox())!;
      expect(bounds.width).toBeGreaterThanOrEqual(44);
      expect(bounds.height).toBeGreaterThanOrEqual(44);
      await loadMore.click();
      await expect(list.getByRole('listitem')).toHaveCount(35);
      await expect(loadMore).toBeHidden();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      ).toBe(true);
    });
  }
}

test('links SDK examples to the skill connection instructions', async ({ page }) => {
  await page.goto(homepage);
  const section = page.getByRole('region', { name: 'Works with the SDK you already use.' });
  await expect(
    section.getByText(
      'Names and marks belong to their respective owners. Listing an SDK does not imply endorsement.',
      { exact: true },
    ),
  ).toBeVisible();

  const connectionGuide = section.getByRole('link', { name: 'Connect an agent to its SDK' });
  const destination = withBase('/docs/designing-agents/#follow-the-defining-sdk', basePath);
  await expect(connectionGuide).toHaveAttribute('href', destination);
  await connectionGuide.click();
  await expect(page).toHaveURL(destination);
  await expect(page.getByRole('heading', { name: 'Follow the defining SDK' })).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`keeps every SDK available in ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 900 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(homepage);
      const list = page.getByRole('list', { name: 'SDKs', exact: true });
      await expect(list.getByRole('listitem')).toHaveCount(35);
      await expect(page.getByRole('button', { name: 'Load more SDKs' })).toBeHidden();
    });
  }
});

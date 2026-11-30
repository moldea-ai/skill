import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { DEFAULT_BASE_PATH, withBase } from '@moldea.ai/website-ui/site';

import { BOOKING_EXAMPLE, BOOKING_EXAMPLE_BEFORE_FILES } from '../../lib/booking-example/index.ts';

const basePath = process.env['BASE_PATH'] ?? DEFAULT_BASE_PATH;
const route = withBase('/how-it-works/', basePath);
const toPublicPath = (publicRoute: string): string => withBase(publicRoute, basePath);

const PAGE_TITLE_WIDTHS = [320, 639, 640, 1023, 1024, 1279, 1280, 1440] as const;

// expected changes in the illustrated booking project, including the two untouched files
const BOOKING_FILE_STATUSES = {
  service: 'modified',
  availability: 'unchanged',
  instructions: 'modified',
  policy: 'unchanged',
} as const;

for (const width of [320, 1440]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`keeps the compact booking source readable at ${width}px in ${colorScheme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(route);

      const example = page.getByRole('article').filter({
        has: page.getByRole('heading', { name: 'Enforces the approval path', exact: true }),
      });
      const source = example.getByRole('group', { name: 'Code block', exact: true });
      await expect(source).toHaveCSS('padding-bottom', width === 320 ? '12px' : '4px');
      await expect(source).toHaveCSS('white-space', 'pre');
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      ).toBe(true);

      await page.evaluate(() => document.fonts.ready);
      const scrollLimit = await source.evaluate((pre) => pre.scrollWidth - pre.clientWidth);
      if (width === 320) {
        expect(scrollLimit).toBeGreaterThan(0);
        await source.focus();
        await expect(source).toBeFocused();
        await source.press('ArrowRight');
        await expect.poll(() => source.evaluate((pre) => pre.scrollLeft)).toBeGreaterThan(0);

        const geometry = await source.evaluate((pre) => {
          const walker = document.createTreeWalker(
            pre.querySelector('code')!,
            NodeFilter.SHOW_TEXT,
          );
          for (let textNode = walker.nextNode(); textNode; textNode = walker.nextNode()) {
            // the opening brace ends the longest line in the booking excerpt
            const index = textNode.textContent?.indexOf('{') ?? -1;
            if (index < 0) continue;

            pre.scrollLeft = pre.scrollWidth;
            const range = document.createRange();
            range.setStart(textNode, index);
            range.setEnd(textNode, index + 1);
            const token = range.getBoundingClientRect();
            const viewportLeft = pre.getBoundingClientRect().left + pre.clientLeft;
            return {
              scrollLeft: pre.scrollLeft,
              leftClearance: token.left - viewportLeft,
              rightClearance: viewportLeft + pre.clientWidth - token.right,
            };
          }
          throw new Error('The booking source has no opening brace');
        });
        expect(geometry.scrollLeft).toBe(scrollLimit);
        expect(geometry.leftClearance).toBeGreaterThanOrEqual(-1);
        expect(geometry.rightClearance).toBeGreaterThanOrEqual(-1);
      } else {
        expect(scrollLimit).toBe(0);
      }
    });

    test(`preserves booking policy Markdown source at ${width}px in ${colorScheme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(route);
      const file = BOOKING_EXAMPLE.files.policy;
      const trigger = page.getByRole('button', {
        name: `Open ${file.path}, unchanged`,
        exact: true,
      });
      await trigger.focus();
      await trigger.press('Enter');
      const dialog = page.getByRole('dialog', { name: file.label, exact: true });
      const source = dialog.getByRole('group', { name: `${file.label} source`, exact: true });
      await expect(source).toBeVisible();
      expect(await source.locator('code').textContent()).toBe(file.source);
      await expect(source.locator('code')).toHaveCSS('white-space', 'pre-wrap');
      await expect(source.getByRole('heading')).toHaveCount(0);
      await expect(dialog.getByRole('button', { name: /Copy/u })).toHaveCount(0);
      const unfocusedShadow = await source.evaluate(
        (element) => getComputedStyle(element).boxShadow,
      );
      await source.focus();
      await expect(source).toBeFocused();
      await expect(source).not.toHaveCSS('box-shadow', unfocusedShadow);
      const selected = await source.locator('code').evaluate((element) => {
        const selection = window.getSelection()!;
        const range = document.createRange();
        range.selectNodeContents(element);
        selection.removeAllRanges();
        selection.addRange(range);
        const text = selection.toString();
        selection.removeAllRanges();
        return text;
      });
      expect(selected).toBe(file.source);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      ).toBe(true);
      expect(
        (await new AxeBuilder({ page }).include('dialog[open]').analyze()).violations,
      ).toStrictEqual([]);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
    });
  }
}

/** Returns the exact responsive font size owned by Website UI's page-title role. */
const getPageTitleFontSize = (width: number): number => {
  if (width >= 1024) return 60;
  if (width >= 640) return 48;
  return 36;
};

/** Verifies the representative page title after the real bold Ubuntu Sans face has loaded. */
const expectPageTitle = async (
  page: Page,
  heading: Locator,
  nextContent: Locator,
  width: number,
): Promise<void> => {
  await expect(heading).toBeVisible();

  const fontAvailability = await heading.evaluate(async (element) => {
    const text = (element.textContent ?? '').replaceAll(/\s+/gu, ' ').trim();
    const fontSize = getComputedStyle(element).fontSize;
    const fontSpecification = `700 ${fontSize} "Ubuntu Sans Variable"`;
    const loadedFontFaces = await document.fonts.load(fontSpecification, text);

    await document.fonts.ready;

    return {
      isAvailable: document.fonts.check(fontSpecification, text),
      loadedFaceCount: loadedFontFaces.length,
    };
  });

  expect(fontAvailability.loadedFaceCount).toBeGreaterThan(0);
  expect(fontAvailability.isAvailable).toBe(true);

  const typography = await heading.evaluate((element) => {
    const computedStyle = getComputedStyle(element);
    const bounds = element.getBoundingClientRect();

    return {
      blockHeight: bounds.height,
      bottom: bounds.bottom,
      clientWidth: element.clientWidth,
      fontFamily: computedStyle.fontFamily,
      fontSize: Number.parseFloat(computedStyle.fontSize),
      fontWeight: computedStyle.fontWeight,
      left: bounds.left,
      letterSpacing: Number.parseFloat(computedStyle.letterSpacing),
      lineHeight: Number.parseFloat(computedStyle.lineHeight),
      overflowX: computedStyle.overflowX,
      overflowY: computedStyle.overflowY,
      overflowWrap: computedStyle.overflowWrap,
      right: bounds.right,
      scrollWidth: element.scrollWidth,
      textWrap: computedStyle.textWrap,
    };
  });
  const expectedFontSize = getPageTitleFontSize(width);

  expect(typography.fontFamily).toContain('Ubuntu Sans Variable');
  expect(typography.fontSize).toBeCloseTo(expectedFontSize, 2);
  expect(typography.fontWeight).toBe('700');
  expect(typography.lineHeight).toBeCloseTo(expectedFontSize * 1.15, 2);
  expect(typography.letterSpacing).toBeCloseTo(expectedFontSize * -0.04, 2);
  expect(typography.textWrap).toBe('balance');
  expect(typography.overflowWrap).toBe('break-word');
  expect(typography.blockHeight).toBeGreaterThanOrEqual(typography.lineHeight - 1);
  expect(['clip', 'hidden']).not.toContain(typography.overflowX);
  expect(['clip', 'hidden']).not.toContain(typography.overflowY);
  expect(typography.scrollWidth).toBeLessThanOrEqual(typography.clientWidth + 1);
  expect(typography.left).toBeGreaterThanOrEqual(-1);
  expect(typography.right).toBeLessThanOrEqual(width + 1);

  const nextContentTop = await nextContent.evaluate(
    (element) => element.getBoundingClientRect().top,
  );
  expect(nextContentTop).toBeGreaterThanOrEqual(typography.bottom - 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    width,
  );
};

for (const width of PAGE_TITLE_WIDTHS) {
  for (const theme of ['light', 'dark'] as const) {
    test(`keeps the page title legible at ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ height: 900, width });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(route);

      const pageTitle = page.getByRole('heading', {
        level: 1,
        name: 'From project context to a working agent.',
      });

      await expectPageTitle(
        page,
        pageTitle,
        pageTitle.locator('xpath=following-sibling::*[1]'),
        width,
      );
    });
  }
}

test('follows one booking request through five connected stages', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(route);

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'From project context to a working agent.',
    }),
  ).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0);
  await expect(
    page.getByText(
      'Make our booking assistant offer only available times and send same-day requests to staff.',
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      'I connected live availability, kept same-day approval in the scheduling service, and checked the complete flow.',
      { exact: true },
    ),
  ).toBeVisible();
  await expect(page.locator('[data-workflow-stage]')).toHaveCount(5);
  await expect(
    page.getByRole('navigation', { name: 'Primary navigation' }).locator('a[aria-current="page"]'),
  ).toHaveText('How it works');

  const [heroCopyBounds, heroConversationBounds] = await Promise.all([
    page.locator('[data-workflow-hero-copy]').boundingBox(),
    page.locator('[data-workflow-conversation]').boundingBox(),
  ]);
  expect(heroCopyBounds).not.toBeNull();
  expect(heroConversationBounds).not.toBeNull();
  if (heroCopyBounds && heroConversationBounds) {
    expect(heroConversationBounds.width).toBeGreaterThan(heroCopyBounds.width);
    expect(heroConversationBounds.width / heroCopyBounds.width).toBeCloseTo(1 / 0.9, 2);
  }

  for (const file of Object.values(BOOKING_EXAMPLE.files).filter((file) => file.id !== 'tests')) {
    const status = BOOKING_FILE_STATUSES[file.id];
    const trigger = page.getByRole('button', {
      name: `Open ${file.path}, ${status}`,
      exact: true,
    });
    await expect(trigger).toBeVisible();
    const marker = trigger.getByText('M', { exact: true });
    await expect(marker).toHaveCount(status === 'unchanged' ? 0 : 1);
  }

  const stageIds = await page
    .locator('[data-workflow-stage]')
    .evaluateAll((stages) => stages.map((stage) => stage.id));
  expect(stageIds).toStrictEqual([
    'project-context',
    'connections',
    'connected-change',
    'verification',
    'next-session',
  ]);
  await expect(page.locator('[data-context-selection]')).toContainText(
    'Same-day requests need staff approval.',
  );
  await expect(page.locator('[data-context-selection] [data-file-preview]')).toHaveCount(2);
  await expect(page.locator('[data-connection-item]')).toHaveCount(4);
  await expect(page.locator('[data-connection-map]')).toContainText(
    'Four affected parts found before the first edit.',
  );
  await expect(page.locator('[data-requested-outcome-agent-mark]')).toHaveAttribute(
    'src',
    toPublicPath('/logo/icon-xs-dark.png'),
  );
  await expect(page.locator('[data-connection-map] .lucide-bot')).toHaveCount(0);
  await expect(page.locator('[data-connected-change] .lucide-bot')).toHaveCount(1);
  await expect(page.locator('[data-connected-change]')).toContainText(
    'Each rule keeps one owner. No duplicate prompt policy.',
  );
  await expect(page.locator('[data-connected-change]')).toContainText(
    'The scheduling service enforces the rule. Staff owns the approval decision.',
  );
  await expect(page.locator('[data-verification-row]')).toHaveCount(3);
  await expect(page.locator('[data-booking-availability]')).toContainText('Availability');
  await expect(page.locator('[data-booking-availability] dl > div')).toHaveText([
    /Today:\s*10:00/u,
    /Tomorrow:\s*14:30/u,
  ]);
  await expect(page.locator('[data-verification-row]')).toHaveText([
    /Today.*11:00.*Not offered/su,
    /Today.*10:00.*Waiting for staff/su,
    /Tomorrow.*14:30.*Booking confirmed/su,
  ]);
  await expect(
    page.getByText('Project memory, available when the next task needs it.'),
  ).toBeVisible();
  await expect(page.locator('[data-later-session-chat] [data-chat-message]')).toHaveCount(2);
  await expect(
    page.locator('[data-later-session-chat]').getByRole('list', {
      name: 'Later booking conversation',
    }),
  ).toContainText('Coding agent');
  await expect(page.locator('[data-code-copy-button]')).toHaveCount(0);

  await expect(page.locator('h1 code')).toHaveCount(0);
  await expect(
    page.locator('[data-workflow-hero-copy] p code').filter({ hasText: /^moldea$/u }),
  ).toHaveText('moldea');

  const accessibilityResults = await new AxeBuilder({ page }).analyze();
  expect(accessibilityResults.violations).toStrictEqual([]);
});

test('keeps both visual narratives and their technical links available without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  await page.goto(toPublicPath('/capabilities/'));
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Project context first. Agent capabilities when you need them.',
    }),
  ).toBeVisible();
  await expect(page.locator('[data-capability-section]')).toHaveCount(6);
  await expect(page.getByRole('link', { name: 'Project state guide' })).toHaveAttribute(
    'href',
    toPublicPath('/docs/project-state/'),
  );

  await page.goto(route);
  await expect(page.locator('[data-workflow-stage]')).toHaveCount(5);
  await expect(page.locator('[data-project-file-path]')).toHaveCount(4);
  await expect(page.locator('[data-project-file-fallback]')).toHaveCount(4);
  await expect(
    page.locator('[data-project-file-fallback]').getByText('M', { exact: true }),
  ).toHaveCount(2);
  await expect(
    page.locator('[data-project-file-fallback]').getByText('A', { exact: true }),
  ).toHaveCount(0);
  await expect(page.locator('[data-verification-row]')).toHaveCount(3);
  await expect(
    page.getByRole('link', { name: 'Inspect the evidence', exact: true }),
  ).toHaveAttribute('href', toPublicPath('/evidence/'));
  await expect(
    page.getByRole('link', { name: 'Read the technical workflow', exact: true }),
  ).toHaveAttribute('href', toPublicPath('/docs/how-it-works/'));

  await context.close();
});

test('opens the booking project files with the keyboard and returns focus on mobile', async ({
  browser,
}) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    const context = await browser.newContext({
      colorScheme,
      reducedMotion: 'reduce',
      viewport: { height: 900, width: 320 },
    });
    try {
      const page = await context.newPage();
      await page.goto(route);
      for (const file of Object.values(BOOKING_EXAMPLE.files).filter(
        (file) => file.id !== 'tests',
      )) {
        const trigger = page.getByRole('button', {
          name: `Open ${file.path}, ${BOOKING_FILE_STATUSES[file.id]}`,
          exact: true,
        });
        await trigger.focus();
        await expect(trigger).toBeFocused();
        await trigger.press('Enter');
        const dialog = page.getByRole('dialog', { name: file.label, exact: true });
        await expect(dialog).toBeVisible();
        await expect(dialog).toContainText(file.path.split('/').at(-1)!);
        if (BOOKING_FILE_STATUSES[file.id] === 'modified') {
          const diff = dialog.getByRole('region', { name: `${file.label} changes`, exact: true });
          await expect(diff).toHaveAttribute('data-code-diff', 'unified');
          await expect(diff.locator('[data-diff-line] code').first()).toHaveCSS(
            'white-space',
            file.language === 'markdown' ? 'pre-wrap' : 'pre',
          );
          await expect(diff).not.toContainText('No newline at end of file');
          await expect(diff).not.toContainText('Before');
          await expect(diff).not.toContainText('After');
          const before = await diff
            .locator('[data-diff-line]:not([data-diff-line="added"]) code')
            .allTextContents();
          const after = await diff
            .locator('[data-diff-line]:not([data-diff-line="removed"]) code')
            .allTextContents();
          expect(before.join('\n')).toBe(BOOKING_EXAMPLE_BEFORE_FILES[file.path]!.trimEnd());
          expect(after.join('\n')).toBe(file.source.trimEnd());
          await expect(diff.locator('[data-diff-line="added"]')).not.toHaveCount(0);
          if (file.id === 'service') {
            await expect(diff.locator('[data-moldea-diff-change]')).toHaveCount(0);
          }
        } else if (file.language === 'typescript') {
          await expect(dialog.locator('pre')).toHaveText(file.source);
        } else {
          expect(
            await dialog
              .getByRole('group', { name: `${file.label} source` })
              .locator('code')
              .textContent(),
          ).toBe(file.source);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        const accessibilityResults = await new AxeBuilder({ page }).analyze();
        expect(accessibilityResults.violations).toStrictEqual([]);
        await dialog.press('Escape');
        await expect(dialog).not.toBeVisible();
        await expect(trigger).toBeFocused();
      }
    } finally {
      await context.close();
    }
  }
});

test('keeps the file tree compact and the owner previews balanced across viewport sizes', async ({
  page,
}) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const width of [320, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const tree = page.locator('[data-project-file-tree]');
      await expect(tree.locator('[data-project-file-path]')).toHaveCount(4);
      await expect(tree).toContainText('src/');
      await expect(tree).toContainText('moldea/');
      const treeBounds = await tree.boundingBox();
      expect(treeBounds).not.toBeNull();
      // four file rows and four directory rows remain single-line, with larger mobile targets
      expect(treeBounds!.height).toBeLessThanOrEqual(4 * (width < 640 ? 36 : 28) + 4 * 28 + 1);

      const previews = await page
        .locator('[data-connected-change] [data-file-preview]')
        .evaluateAll((elements) =>
          elements.map((element) => {
            const { top, height } = element.getBoundingClientRect();
            const content = element.lastElementChild!;
            const contentTop = content.getBoundingClientRect().top;
            const firstChildTop = content.firstElementChild!.getBoundingClientRect().top;
            return { top, height, contentInset: firstChildTop - contentTop };
          }),
        );
      expect(previews).toHaveLength(3);
      for (const preview of previews) {
        expect(preview.contentInset).toBeCloseTo(12, 0);
      }
      if (width >= 768) {
        for (const preview of previews) {
          expect(Math.abs(preview.top - previews[0]!.top)).toBeLessThanOrEqual(1);
          expect(Math.abs(preview.height - previews[0]!.height)).toBeLessThanOrEqual(1);
        }
      } else {
        const sectionBottom = await page
          .locator('#connected-change')
          .evaluate((element) => element.getBoundingClientRect().bottom);
        const exampleBottom = await page
          .locator('[data-connected-change]')
          .evaluate((element) => element.getBoundingClientRect().bottom);
        expect(sectionBottom - exampleBottom).toBeLessThanOrEqual(1);
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      ).toBe(true);
    }
  }
});

test('keeps the complete workflow readable at 320px in both themes', async ({ browser }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    const context = await browser.newContext({
      colorScheme,
      reducedMotion: 'reduce',
      viewport: { height: 900, width: 320 },
    });
    const page = await context.newPage();
    await page.goto(route);

    const dimensions = await page.evaluate(() => ({
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
    }));
    expect(dimensions.documentWidth, colorScheme).toBeLessThanOrEqual(dimensions.viewportWidth);
    await expect(page.locator('[data-workflow-conversation]')).toBeVisible();
    await expect(page.locator('[data-connection-map]')).toBeVisible();
    await expect(page.locator('[data-verification-board]')).toBeVisible();
    await expect(page.locator('[data-next-session-visual]')).toBeVisible();

    const workflowLink = page.getByRole('link', { name: 'Follow the workflow' });
    await workflowLink.focus();
    await expect(workflowLink).toBeFocused();

    await context.close();
  }
});

test.describe('video walkthrough', () => {
  const walkthrough = {
    route: '/how-it-works/',
    title: 'Keep project knowledge in Git with moldea',
    triggerLabel: 'Watch the workflow',
    videoId: 'j2M65xhlQoc',
    coverName: 'context-alignment',
  } as const;

  test.beforeEach(async ({ page }) => {
    // only YouTube is substituted; the real shared dialog and player lifecycle remain active
    await page.route('https://www.youtube-nocookie.com/embed/**', async (route) => {
      await route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html lang="en"><head><title>Video player</title></head><body><main>Video player</main></body></html>',
      });
    });
  });

  for (const width of [320, 1440]) {
    test.describe(`video at ${width}px`, () => {
      test.use({ hasTouch: width === 320, isMobile: width === 320 });
      for (const colorScheme of ['light', 'dark'] as const) {
        test(`opens ${walkthrough.triggerLabel} at ${width}px in ${colorScheme} and releases its player`, async ({
          page,
        }) => {
          const playerRequests: string[] = [];
          const pageErrors: string[] = [];
          page.on('request', (request) => {
            if (request.url().startsWith('https://www.youtube-nocookie.com/embed/'))
              playerRequests.push(request.url());
          });
          page.on('pageerror', (error) => pageErrors.push(error.message));
          await page.setViewportSize({ width, height: 740 });
          await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
          await page.goto(toPublicPath(walkthrough.route));

          const trigger = page.getByRole('button', {
            name: walkthrough.triggerLabel,
            exact: true,
          });
          const dialog = page.getByRole('dialog', { name: walkthrough.title, exact: true });
          const player = page.getByTitle(walkthrough.title, { exact: true });
          await expect(trigger).toBeVisible();
          await expect(player).toHaveCount(0);
          expect(playerRequests).toStrictEqual([]);
          await trigger.focus();
          await expect(trigger).toBeFocused();
          const focusStyle = await trigger.evaluate((element) => {
            const style = getComputedStyle(element);
            return { outline: Number.parseFloat(style.outlineWidth), shadow: style.boxShadow };
          });
          expect(focusStyle.outline > 0 || focusStyle.shadow !== 'none').toBe(true);
          await trigger.press('Enter');
          await expect(dialog).toBeVisible();
          const close = dialog.getByRole('button', { name: 'Close dialog', exact: true });
          await expect(close).toBeFocused();
          const play = dialog.getByRole('button', {
            name: `Play ${walkthrough.title}`,
            exact: true,
          });
          const poster = play.locator('img');
          await expect(play).toBeVisible();
          await expect(poster).toHaveAttribute('alt', '');
          await expect(poster).toHaveAttribute('width', '1024');
          await expect(poster).toHaveAttribute('height', '576');
          await expect(poster).toHaveAttribute('src', new RegExp(walkthrough.coverName, 'u'));
          await expect(poster).toHaveAttribute('srcset', /320w.*640w.*1024w.*2048w/u);
          await expect(poster).toHaveCSS('object-fit', 'contain');
          await expect
            .poll(() =>
              poster.evaluate(
                (image: HTMLImageElement) => image.complete && image.naturalWidth > 0,
              ),
            )
            .toBe(true);
          await expect(player).toHaveCount(0);
          expect(playerRequests).toStrictEqual([]);
          await play.focus();
          await play.press('Enter');
          await expect(dialog).toBeFocused();
          await expect(play).toBeHidden();
          await expect(player).toHaveAttribute(
            'src',
            `https://www.youtube-nocookie.com/embed/${walkthrough.videoId}?autoplay=1`,
          );
          await expect(player).toHaveAttribute('allowfullscreen', '');
          await expect(player).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
          await expect.poll(() => playerRequests.length).toBe(1);
          const videoBounds = await player.boundingBox();
          expect(videoBounds).not.toBeNull();
          expect(videoBounds!.width).toBeGreaterThan(0);
          expect(videoBounds!.height).toBeGreaterThanOrEqual(200);
          expect(
            Math.abs(videoBounds!.height - Math.max(200, (videoBounds!.width * 9) / 16)),
          ).toBeLessThanOrEqual(2);
          expect(videoBounds!.x).toBeGreaterThanOrEqual(0);
          expect(videoBounds!.x + videoBounds!.width).toBeLessThanOrEqual(width);
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
            ),
          ).toBe(true);
          await expect(
            page.getByRole('link', { name: walkthrough.triggerLabel, exact: true }),
          ).toHaveCount(0);
          const accessibility = await new AxeBuilder({ page })
            .include('dialog[open]')
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(accessibility.violations).toStrictEqual([]);

          await page.keyboard.press('Escape');
          await expect(dialog).toBeHidden();
          await expect(player).toHaveCount(0);
          await expect(trigger).toBeFocused();
          await trigger.press('Enter');
          await expect(play).toBeVisible();
          await expect(player).toHaveCount(0);
          expect(playerRequests).toHaveLength(1);
          await play.click();
          await expect(player).toBeVisible();
          await expect(dialog).toBeFocused();
          await expect.poll(() => playerRequests.length).toBe(2);
          await close.click();
          await expect(dialog).toBeHidden();
          await expect(player).toHaveCount(0);
          await expect(trigger).toBeFocused();
          expect(pageErrors).toStrictEqual([]);
        });
      }
    });
  }

  test('restores the cover after closing before Play without contacting YouTube', async ({
    page,
  }) => {
    const playerRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().startsWith('https://www.youtube-nocookie.com/embed/'))
        playerRequests.push(request.url());
    });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(toPublicPath(walkthrough.route));
    const trigger = page.getByRole('button', { name: walkthrough.triggerLabel, exact: true });
    const dialog = page.getByRole('dialog', { name: walkthrough.title, exact: true });
    const play = dialog.getByRole('button', { name: `Play ${walkthrough.title}`, exact: true });
    await trigger.click();
    await expect(play).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(play).toBeVisible();
    await expect
      .poll(() =>
        play
          .locator('img')
          .evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
      )
      .toBe(true);
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(playerRequests).toStrictEqual([]);
    await dialog.getByRole('button', { name: 'Close dialog', exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test(`keeps ${walkthrough.triggerLabel} available on YouTube`, async ({ page }) => {
      await page.goto(toPublicPath(walkthrough.route));
      const fallback = page.getByRole('link', {
        name: walkthrough.triggerLabel,
        exact: true,
      });
      await expect(fallback).toBeVisible();
      await expect(fallback).toHaveAttribute(
        'href',
        `https://www.youtube.com/watch?v=${walkthrough.videoId}`,
      );
      expect(await fallback.getAttribute('target')).toBeNull();
      await expect(page.locator('iframe')).toHaveCount(0);
    });
  });

  test('keeps the video link available without native dialog support', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
        configurable: true,
        value: undefined,
      });
    });
    await page.goto(toPublicPath(walkthrough.route));
    const fallback = page.getByRole('link', {
      name: walkthrough.triggerLabel,
      exact: true,
    });
    await expect(fallback).toBeVisible();
    await expect(fallback).toHaveAttribute(
      'href',
      `https://www.youtube.com/watch?v=${walkthrough.videoId}`,
    );
    await expect(
      page.getByRole('button', { name: walkthrough.triggerLabel, exact: true }),
    ).toHaveCount(0);
    await expect(page.locator('iframe')).toHaveCount(0);
  });
});

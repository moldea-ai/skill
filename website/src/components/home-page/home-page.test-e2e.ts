import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { RUNTIME_CATALOG } from '@moldea.ai/website-ui/runtime-catalog';
import { DEFAULT_BASE_PATH, withBase } from '@moldea.ai/website-ui/site';

import { loadWebsiteModel } from '../../lib/generation/generation.ts';
import { LANDING_EXAMPLE_PREVIEW } from '../../lib/landing-example/index.ts';
import {
  CLOUD_WEBSITE_URL,
  PACKAGES_WEBSITE_URL,
  SKILLS_DIRECTORY_URL,
} from '../../lib/model/constants.ts';
import { getSemanticReleaseEvidenceSummary } from '../../lib/release-evidence/index.ts';

const basePath = process.env['BASE_PATH'] ?? DEFAULT_BASE_PATH;
const toPublicPath = (route: string): string => withBase(route, basePath);

const HEADING_ROLE_WIDTHS = [320, 359, 360, 639, 640, 1023, 1024, 1279, 1280, 1440] as const;
const HOME_HEADING_ROLE_VALUES = {
  display: { letterSpacing: -0.045, lineHeight: 1.1 },
  section: { letterSpacing: -0.025, lineHeight: 1.2 },
} as const;

type IHomeHeadingRole = keyof typeof HOME_HEADING_ROLE_VALUES;

/** Returns a home heading's size, including the narrow-phone hero adjustment. */
const getHeadingRoleFontSize = (role: IHomeHeadingRole, width: number): number => {
  if (role === 'display') {
    if (width < 360) return 36;
    if (width >= 1280) return 72;
    if (width >= 640) return 60;
    return 48;
  }

  if (width >= 1024) return 48;
  if (width >= 640) return 36;
  return 30;
};

/** Verifies a home-page heading role after the real bold Ubuntu Sans face has loaded. */
const expectHeadingRole = async (
  page: Page,
  heading: Locator,
  nextContent: Locator,
  role: IHomeHeadingRole,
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
    const measurements = {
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

    // measure the unwrapped text last, after the rendered layout has been read
    element.style.whiteSpace = 'nowrap';
    const fitsOnOneLine = element.scrollWidth <= element.clientWidth;
    element.style.removeProperty('white-space');

    return { ...measurements, fitsOnOneLine };
  });
  const expectedFontSize = getHeadingRoleFontSize(role, width);
  const expectedValues = HOME_HEADING_ROLE_VALUES[role];

  expect(typography.fontFamily).toContain('Ubuntu Sans Variable');
  expect(typography.fontSize).toBeCloseTo(expectedFontSize, 2);
  expect(typography.fontWeight).toBe('700');
  expect(typography.lineHeight).toBeCloseTo(expectedFontSize * expectedValues.lineHeight, 2);
  expect(typography.letterSpacing).toBeCloseTo(expectedFontSize * expectedValues.letterSpacing, 2);
  expect(typography.textWrap).toBe('balance');
  expect(typography.overflowWrap).toBe('break-word');
  // a heading too long for one line must grow taller instead of clipping its wrapped text
  expect(typography.blockHeight).toBeGreaterThan(
    typography.fitsOnOneLine ? typography.lineHeight - 1 : typography.lineHeight * 1.5,
  );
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

for (const width of HEADING_ROLE_WIDTHS) {
  for (const theme of ['light', 'dark'] as const) {
    test(`keeps display and section headings legible at ${width}px in ${theme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ height: 900, width });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(toPublicPath('/'));

      const displayTitle = page.getByRole('heading', {
        level: 1,
        name: 'Keep project context with your code.',
      });
      const sectionTitle = page.getByRole('heading', {
        level: 2,
        name: 'Your coding agent can remember. Your project still needs a system.',
      });

      await expectHeadingRole(
        page,
        displayTitle,
        displayTitle.locator('xpath=following-sibling::*[1]'),
        'display',
        width,
      );
      const hero = page.locator('[data-home-hero]');
      const heroBounds = await hero.boundingBox();
      const copyBounds = await displayTitle.locator('..').boundingBox();
      const previewBounds = await hero
        .getByRole('article', { name: 'Illustrative support agent project' })
        .boundingBox();
      expect(heroBounds).not.toBeNull();
      expect(copyBounds).not.toBeNull();
      expect(previewBounds).not.toBeNull();
      if (!heroBounds || !copyBounds || !previewBounds) return;
      const heroInset = width >= 1024 ? 80 : width >= 640 ? 72 : 56;
      expect(Math.min(copyBounds.y, previewBounds.y) - heroBounds.y).toBeCloseTo(heroInset, 0);
      if (width >= 1024) {
        expect(copyBounds.y + copyBounds.height / 2).toBeCloseTo(
          previewBounds.y + previewBounds.height / 2,
          0,
        );
      }
      const badgeBounds = await hero.getByRole('list', { name: 'Skill foundations' }).boundingBox();
      const eyebrowBounds = await hero
        .getByText('Open-source coding agent skill', { exact: true })
        .boundingBox();
      const titleBounds = await displayTitle.boundingBox();
      expect(badgeBounds).not.toBeNull();
      expect(eyebrowBounds).not.toBeNull();
      expect(titleBounds).not.toBeNull();
      if (!badgeBounds || !eyebrowBounds || !titleBounds) return;
      expect(eyebrowBounds.y - badgeBounds.y - badgeBounds.height).toBeCloseTo(28, 0);
      expect(titleBounds.y - eyebrowBounds.y - eyebrowBounds.height).toBeCloseTo(16, 0);
      if (width >= 768) {
        const projectCard = page.locator('[data-home-evidence-card="journeys"]');
        await expect(projectCard).toBeVisible();
        const projectBounds = await projectCard.boundingBox();
        const decisionBounds = await page
          .locator('[data-home-evidence-card="decision"]')
          .boundingBox();
        expect(projectBounds).not.toBeNull();
        expect(decisionBounds).not.toBeNull();
        expect(projectBounds!.y).toBeCloseTo(decisionBounds!.y, 0);
        expect(projectBounds!.width).toBeCloseTo(decisionBounds!.width, 0);
        expect(projectBounds!.x).toBeGreaterThan(decisionBounds!.x);
      }
      if (width >= 1024) {
        for (const titleId of [
          'why-moldea-title',
          'capabilities-overview-title',
          'behavior-alignment-title',
          'sdk-examples-title',
          'repository-format-title',
          'getting-started-title',
          'coding-agent-compatibility-title',
        ]) {
          const headerBottoms = await page.locator(`#${titleId}`).evaluate((element) => {
            const header = element.closest('header');
            const [titleColumn, descriptionColumn] = header?.children ?? [];
            if (!titleColumn || !descriptionColumn) return null;
            return {
              title: titleColumn.getBoundingClientRect().bottom,
              description: descriptionColumn.getBoundingClientRect().bottom,
            };
          });
          expect(headerBottoms).not.toBeNull();
          if (!headerBottoms) return;
          expect(headerBottoms.title).toBeCloseTo(headerBottoms.description, 0);
        }
      }
      await expectHeadingRole(
        page,
        sectionTitle,
        page.locator('[data-why-moldea-comparison]'),
        'section',
        width,
      );
    });
  }
}

for (const width of [320, 1440]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`renders SDK examples at ${width}px in ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(toPublicPath('/'));
      const section = page.getByRole('region', { name: 'Works with the SDK you already use.' });
      const grid = section.getByRole('list', { name: 'SDKs' });
      const links = grid.getByRole('link');
      await expect(links).toHaveCount(width === 320 ? 3 : 9);
      const loadMore = section.getByRole('button', { name: 'Load more SDKs' });
      await loadMore.focus();
      await page.keyboard.press('Enter');
      await expect(links).toHaveCount(RUNTIME_CATALOG.length);
      await expect(links.nth(width === 320 ? 3 : 9)).toBeFocused();
      await expect(loadMore).toBeHidden();
      await expect(links).toHaveCount(RUNTIME_CATALOG.length);
      for (const { displayName, packageName, websiteUrl } of RUNTIME_CATALOG) {
        await expect(
          grid.getByRole('link', {
            name: packageName ? `${displayName} ${packageName}` : displayName,
            exact: false,
          }),
        ).toHaveAttribute('href', websiteUrl);
      }
      for (const logo of await grid.locator('img').all()) {
        await expect(logo).toHaveAttribute('alt', '');
        await expect(logo).toHaveAttribute('loading', 'lazy');
        await expect(logo).toHaveAttribute('decoding', 'async');
        await expect(logo).toHaveAttribute('width', '56');
        await expect(logo).toHaveAttribute('height', '56');
      }
      await links.first().scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          grid
            .locator('img:visible')
            .first()
            .evaluate((image) => (image as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0);
      await links.first().focus();
      await page.keyboard.press('Tab');
      await expect(links.nth(1)).toBeFocused();
      const focus = await links.nth(1).evaluate((link) => ({
        outlineWidth: Number.parseFloat(getComputedStyle(link).outlineWidth),
        boxShadow: getComputedStyle(link).boxShadow,
      }));
      expect(focus.outlineWidth > 0 || focus.boxShadow !== 'none').toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      const accessibility = await new AxeBuilder({ page }).include('[data-sdk-examples]').analyze();
      expect(accessibility.violations).toStrictEqual([]);
    });
  }
}

test('leads with project context while retaining the connected-agent example and adoption paths', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(toPublicPath('/'));

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Keep project context with your code.',
    }),
  ).toBeVisible();
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'Map durable project context in guided rounds, then use it to plan product behavior, update code and connect project agents.',
  );
  await expect(
    page.getByRole('article', { name: 'Illustrative support agent project' }),
  ).toBeVisible();
  const model = loadWebsiteModel();
  await expect(
    page.getByText(`Agent Skill · v${model.skill.version}`, { exact: true }),
  ).toBeVisible();

  const primaryInstallLink = page
    .locator('[data-home-hero]')
    .getByRole('link', { name: 'Install the skill', exact: true });
  await expect(primaryInstallLink).toHaveAttribute('href', toPublicPath('/get-started/'));
  await expect(primaryInstallLink.locator('svg.lucide-arrow-right')).toHaveCount(1);
  await primaryInstallLink.focus();
  await primaryInstallLink.press('Enter');
  await expect(page).toHaveURL(toPublicPath('/get-started/'));
  await expect(
    page.getByRole('heading', { level: 1, name: 'Get started with moldea' }),
  ).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(toPublicPath('/'));
  await expect(
    page.getByRole('heading', { level: 2, name: 'Install, then map your project.' }),
  ).toBeVisible();

  const setupVideo = page
    .locator('[data-home-hero]')
    .getByRole('button', { name: 'Watch setup video', exact: true });
  await expect(setupVideo).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(setupVideo.locator('svg')).toHaveAttribute('aria-hidden', 'true');

  const cloudLink = page
    .locator('[data-home-hero]')
    .getByRole('link', { name: 'Explore moldea Cloud (opens in a new tab)', exact: true });
  await expect(cloudLink).toHaveAttribute('href', CLOUD_WEBSITE_URL);
  await expect(cloudLink).toHaveAttribute('target', '_blank');
  await expect(cloudLink).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(cloudLink).toContainText('moldea Cloud');
  await expect(cloudLink.locator('code')).toHaveText('moldea Cloud');
  await cloudLink.focus();
  await expect(cloudLink).toBeFocused();

  for (const [kind, preview] of [
    ['application', LANDING_EXAMPLE_PREVIEW.policyDiff],
    ['tests', LANDING_EXAMPLE_PREVIEW.testDiff],
    ['context', LANDING_EXAMPLE_PREVIEW.contextDiff],
    ['instruction', LANDING_EXAMPLE_PREVIEW.instructionDiff],
  ] as const) {
    const comparison = page.locator(`[data-maintenance-diff="${kind}"]`);
    expect(
      await comparison.locator('[data-diff-line="removed"] code').allTextContents(),
    ).toStrictEqual(preview.oldValue.trimEnd().split('\n'));
    expect(
      await comparison.locator('[data-diff-line="added"] code').allTextContents(),
    ).toStrictEqual(preview.newValue.trimEnd().split('\n'));
  }

  const workflowLink = page
    .getByRole('navigation', { name: 'Primary navigation' })
    .getByRole('link', { name: 'How it works', exact: true });
  await workflowLink.focus();
  await workflowLink.press('Enter');
  await expect(page).toHaveURL(toPublicPath('/how-it-works/'));
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'From project context to a working agent.',
    }),
  ).toBeVisible();
});

test('presents the product story before proof and adoption', async ({ page }) => {
  const model = loadWebsiteModel();
  const { currentSemanticAssurance, releaseEvidence, semanticEvaluation } = model;
  const semanticReleaseSummary = getSemanticReleaseEvidenceSummary(
    releaseEvidence,
    currentSemanticAssurance,
  );
  await page.goto(toPublicPath('/'));

  const orderedHeadings = [
    { level: 2, name: 'See how project context reaches your coding agent.' },
    {
      level: 2,
      name: 'Your coding agent can remember. Your project still needs a system.',
    },
    { level: 2, name: 'One skill for the complete moldea workflow.' },
    { level: 2, name: 'Change one rule. See everything it affects.' },
    { level: 2, name: 'Works with the SDK you already use.' },
    { level: 2, name: 'Project context lives beside the code.' },
    { level: 2, name: 'See what was tested.' },
    { level: 2, name: 'Install, then map your project.' },
    { level: 3, name: 'Use the coding agent you already trust.' },
  ] as const;
  const headingTops: number[] = [];

  for (const { level, name } of orderedHeadings) {
    const heading = page.getByRole('heading', { level, name });
    await expect(heading).toBeVisible();
    headingTops.push(await heading.evaluate((element) => element.getBoundingClientRect().top));
  }
  expect(headingTops).toStrictEqual([...headingTops].sort((left, right) => left - right));

  const sectionHeadingTypography = await page.locator('.section-title').evaluateAll((elements) =>
    elements.map((element) => ({
      fontSize: getComputedStyle(element).fontSize,
      letterSpacing: getComputedStyle(element).letterSpacing,
      lineHeight: getComputedStyle(element).lineHeight,
    })),
  );
  expect(sectionHeadingTypography.length).toBeGreaterThan(0);
  expect(
    new Set(sectionHeadingTypography.map((typography) => JSON.stringify(typography))).size,
  ).toBe(1);

  const productStoryBackgrounds = await page
    .locator(
      '[data-home-hero], [data-why-moldea], [data-capabilities-overview], [data-behavior-alignment], [data-sdk-examples], [data-repository-format], [data-home-evidence], [data-adoption]',
    )
    .evaluateAll((sections) =>
      sections.map((section) => getComputedStyle(section).backgroundColor),
    );
  expect(productStoryBackgrounds).toHaveLength(8);
  expect(new Set(productStoryBackgrounds).size).toBeGreaterThan(1);

  const capabilityCardBackgrounds = await page
    .locator('[data-capabilities-overview] li > a')
    .evaluateAll((links) => links.map((link) => getComputedStyle(link).backgroundColor));
  expect(capabilityCardBackgrounds).toHaveLength(6);
  expect(new Set(capabilityCardBackgrounds)).toStrictEqual(new Set(['rgba(0, 0, 0, 0)']));

  const capabilitiesSection = page.getByRole('region', {
    name: 'One skill for the complete moldea workflow.',
  });
  await expect(capabilitiesSection.getByRole('listitem')).toHaveCount(6);
  const capabilityHeadings = [
    'Establish project truth',
    'Keep behavior current',
    'Plan agent systems',
    'Create real agents',
    'Build Agent Skills',
    'Check and fix',
  ] as const;
  await expect(capabilitiesSection.getByRole('heading', { level: 3 })).toHaveText(
    capabilityHeadings,
  );
  const capabilityDestinations = [
    '/capabilities/#project-truth',
    '/capabilities/#keep-behavior-current',
    '/capabilities/#plan-agent-systems',
    '/capabilities/#create-agents',
    '/capabilities/#build-agent-skills',
    '/capabilities/#check-and-fix',
  ] as const;
  const capabilityCards = capabilitiesSection.getByRole('listitem').getByRole('link');
  for (const [index, destination] of capabilityDestinations.entries()) {
    await expect(capabilityCards.nth(index)).toHaveAttribute('href', toPublicPath(destination));
  }
  await expect(
    capabilitiesSection.getByRole('link', { name: 'Explore every capability' }),
  ).toHaveAttribute('href', toPublicPath('/capabilities/'));
  const evidenceSection = page.getByRole('region', { name: 'See what was tested.' });
  await expect(
    evidenceSection.getByRole('link', { name: 'Inspect the decisions' }),
  ).toHaveAttribute('href', toPublicPath(semanticEvaluation.route));
  await expect(
    evidenceSection.getByText(
      `${(semanticReleaseSummary.result?.passedCaseCount ?? 0) + (semanticReleaseSummary.result?.recoveredCaseCount ?? 0)}/${semanticEvaluation.caseCount}`,
      { exact: true },
    ),
  ).toBeVisible();
  await expect(evidenceSection.locator('[data-home-evidence-release-status]')).toHaveCount(0);
  await expect(evidenceSection.locator('[data-home-evidence-result]')).toHaveCount(1);
  await expect(
    evidenceSection.getByRole('list', { name: 'Verified decision behavior' }).getByRole('listitem'),
  ).toHaveText(['Context choices', 'File changes', 'Project boundaries']);

  const evidenceCardBoxes = await evidenceSection
    .locator('[data-home-evidence-card]')
    .evaluateAll((cards) =>
      cards.map((card) => {
        const box = card.getBoundingClientRect();
        return { x: box.x, y: box.y, width: box.width, height: box.height };
      }),
    );
  expect(evidenceCardBoxes).toHaveLength(model.scriptedJourneys === null ? 2 : 3);
  expect(evidenceCardBoxes[1]?.y).toBeCloseTo(evidenceCardBoxes[0]?.y ?? 0, 0);
  expect(evidenceCardBoxes[1]?.x).toBeGreaterThan(evidenceCardBoxes[0]?.x ?? 0);
  expect(evidenceCardBoxes[1]?.width).toBeCloseTo(evidenceCardBoxes[0]?.width ?? 0, 0);
  await expect(evidenceSection.getByRole('link', { name: 'Explore project runs' })).toHaveAttribute(
    'href',
    toPublicPath('/evidence/project-runs/'),
  );

  const compatibilitySection = page.getByRole('region', {
    name: 'Use the coding agent you already trust.',
  });
  await expect(
    compatibilitySection.getByRole('heading', {
      level: 3,
      name: 'Use the coding agent you already trust.',
    }),
  ).toBeVisible();
  const codingAgents = compatibilitySection.getByRole('list', {
    name: 'Compatible coding agents',
  });
  await expect(codingAgents).toBeVisible();
  await expect(codingAgents.getByRole('listitem')).toHaveCount(6);

  const gettingStartedSection = page.getByRole('region', {
    name: 'Install, then map your project.',
  });
  await expect(gettingStartedSection.getByRole('link', { name: 'Get the skill' })).toHaveAttribute(
    'href',
    SKILLS_DIRECTORY_URL,
  );

  const footer = page.locator('footer');
  await expect(footer.getByRole('link', { name: 'Cloud' })).toHaveAttribute(
    'href',
    CLOUD_WEBSITE_URL,
  );
  await expect(footer.getByRole('link', { name: 'Packages' })).toHaveAttribute(
    'href',
    PACKAGES_WEBSITE_URL,
  );
  const exploreNavigation = footer.getByRole('navigation', { name: 'Explore' });
  for (const [name, destination] of [
    ['Capabilities', '/capabilities/'],
    ['How it works', '/how-it-works/'],
    ['Evidence', '/evidence/'],
    ['Docs', '/docs/'],
    ['Get started', '/get-started/'],
    ['llms.txt', '/llms.txt'],
  ] as const) {
    await expect(exploreNavigation.getByRole('link', { name, exact: true })).toHaveAttribute(
      'href',
      toPublicPath(destination),
    );
  }
  const externalFooterLinks = footer.locator('a[target="_blank"]');
  await expect(externalFooterLinks).toHaveCount(5);
  for (let index = 0; index < (await externalFooterLinks.count()); index += 1) {
    await expect(externalFooterLinks.nth(index).locator('[data-external-link-icon]')).toBeVisible();
  }
  await expect(footer).toHaveCSS('margin-top', '0px');
});

test('keeps the complete landing page accessible at 320px in both themes', async ({ browser }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    const context = await browser.newContext({
      colorScheme,
      reducedMotion: 'reduce',
      viewport: { height: 740, width: 320 },
    });
    const page = await context.newPage();
    await page.goto(toPublicPath('/'));

    const documentWidths = await page.evaluate(() => ({
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }));
    expect(documentWidths.scroll).toBeLessThanOrEqual(documentWidths.client);

    const evidence = page.locator('[data-home-evidence]');
    await expect(evidence).toHaveCSS('padding-top', '0px');
    await expect(evidence).toHaveCSS('padding-bottom', '0px');
    const surface = evidence.locator(':scope > div > div');
    const evidenceBounds = (await evidence.boundingBox())!;
    const surfaceBounds = (await surface.boundingBox())!;
    expect(surfaceBounds.y).toBeCloseTo(evidenceBounds.y, 0);
    expect(surfaceBounds.y + surfaceBounds.height).toBeCloseTo(
      evidenceBounds.y + evidenceBounds.height - 1,
      0,
    );

    const accessibilityResults = await new AxeBuilder({ page }).analyze();
    expect(
      accessibilityResults.violations.filter(
        ({ impact }) => impact === 'critical' || impact === 'serious',
      ),
      `The landing page has material accessibility violations in ${colorScheme} mode`,
    ).toStrictEqual([]);

    await context.close();
  }
});

test('keeps selection visible on primary surfaces in light and dark themes', async ({
  browser,
}) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    const context = await browser.newContext({ colorScheme });
    const page = await context.newPage();
    await page.goto(toPublicPath('/'));
    const selections = await page
      .locator('main .dark-surface-selection.bg-primary')
      .filter({ hasText: /\S/u })
      .evaluateAll((surfaces) => {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const painter = canvas.getContext('2d');
        if (painter === null) throw new Error('Selection color sampling is unavailable.');
        return surfaces.map((surface) => {
          const background = getComputedStyle(surface).backgroundColor;
          const text = surface.querySelector('p, code') ?? surface;
          painter.clearRect(0, 0, 1, 1);
          painter.fillStyle = background;
          painter.fillRect(0, 0, 1, 1);
          const before = [...painter.getImageData(0, 0, 1, 1).data].slice(0, 3);
          painter.fillStyle = getComputedStyle(text, '::selection').backgroundColor;
          painter.fillRect(0, 0, 1, 1);
          const selected = [...painter.getImageData(0, 0, 1, 1).data].slice(0, 3);
          return {
            label: text.textContent?.trim(),
            difference: Math.max(
              ...selected.map((channel, index) => Math.abs(channel - before[index]!)),
            ),
          };
        });
      });
    expect(selections.length).toBeGreaterThan(0);
    for (const selection of selections) {
      expect(selection.difference, `${colorScheme}: ${selection.label}`).toBeGreaterThan(40);
    }

    const decisionSelectionContrast = await page
      .locator('[data-home-evidence-card="decision"]')
      .evaluate((surface) => {
        const text = surface.querySelector('h3');
        if (text === null) throw new Error('Decision evidence heading is missing.');
        const selectionStyle = getComputedStyle(text, '::selection');
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const painter = canvas.getContext('2d');
        if (painter === null) throw new Error('Selection color sampling is unavailable.');
        const sample = (color: string): number[] => {
          painter.clearRect(0, 0, 1, 1);
          painter.fillStyle = color;
          painter.fillRect(0, 0, 1, 1);
          return [...painter.getImageData(0, 0, 1, 1).data].slice(0, 3);
        };
        const luminance = (channels: number[]): number => {
          const linearChannels = channels.map((channel) => {
            const normalized = channel / 255;
            return normalized <= 0.04045
              ? normalized / 12.92
              : ((normalized + 0.055) / 1.055) ** 2.4;
          });
          return (
            0.2126 * linearChannels[0]! + 0.7152 * linearChannels[1]! + 0.0722 * linearChannels[2]!
          );
        };
        const backgroundLuminance = luminance(sample(selectionStyle.backgroundColor));
        const foregroundLuminance = luminance(sample(selectionStyle.color));
        const lightest = Math.max(backgroundLuminance, foregroundLuminance);
        const darkest = Math.min(backgroundLuminance, foregroundLuminance);
        return (lightest + 0.05) / (darkest + 0.05);
      });
    expect(
      decisionSelectionContrast,
      `${colorScheme}: decision evidence selection`,
    ).toBeGreaterThan(4.5);
    await context.close();
  }
});

test('balances decisions and platform journeys above full-width project runs', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(toPublicPath('/'));
  const cards = page.locator('[data-home-evidence-card]');
  await expect(cards).toHaveCount(3);
  const [decision, journeys, projects] = await cards.evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return { x: rect.x, y: rect.y, right: rect.right, width: rect.width };
    }),
  );
  expect(decision!.y).toBeCloseTo(journeys!.y, 0);
  expect(decision!.width).toBeCloseTo(journeys!.width, 0);
  expect(projects!.x).toBeCloseTo(decision!.x, 0);
  expect(projects!.right).toBeCloseTo(journeys!.right, 0);
  expect(projects!.y).toBeGreaterThan(journeys!.y);
  await expect(cards.nth(1).locator('[data-conversation]')).toHaveCount(1);
  await expect(cards.nth(1)).toContainText('Claude');
  await expect(cards.nth(1).getByRole('article', { name: 'You message' })).toContainText(
    'Create a triage agent.',
  );
  await expect(cards.nth(1).getByRole('article', { name: 'Coding agent message' })).toContainText(
    'Triage agent created.',
  );
  const request = cards.nth(1).getByText('Create a triage agent.', { exact: true });
  const reply = cards.nth(1).getByText('Triage agent created.', { exact: true });
  await expect(cards.nth(1).getByText('Validation reports valid.', { exact: true })).toBeHidden();
  expect((await request.boundingBox())!.height).toBe(24);
  expect(await reply.evaluate((element) => element.scrollHeight <= element.clientHeight)).toBe(
    true,
  );
  const changedFiles = cards.nth(1).locator('[data-recorded-file-path]');
  await expect(changedFiles).toHaveCount(3);
  expect(
    await changedFiles.evaluateAll((files) =>
      files.map((file) => file.getAttribute('data-file-status')),
    ),
  ).toStrictEqual(['created', 'created', 'modified']);
  expect(
    await changedFiles.evaluateAll((files) =>
      files.map((file) => file.getAttribute('data-recorded-file-path')),
    ),
  ).toStrictEqual([
    'moldea/agents/parcel-triage/description.md',
    'moldea/agents/parcel-triage/instruction.md',
    'moldea/moldea.yaml',
  ]);
  const decisionSummary = page.locator('[data-home-evidence-result="decision"]');
  const originalSummaryHeight = await decisionSummary.evaluate((element) => {
    const first = element.firstElementChild!.getBoundingClientRect();
    const last = element.lastElementChild!.getBoundingClientRect();
    const style = getComputedStyle(element);
    return (
      last.bottom -
      first.top +
      parseFloat(style.paddingTop) +
      parseFloat(style.paddingBottom) +
      parseFloat(style.borderTopWidth) +
      parseFloat(style.borderBottomWidth)
    );
  });
  expect((await decisionSummary.boundingBox())!.height).toBeCloseTo(originalSummaryHeight, 0);
  const decisionChecks = page.getByRole('list', { name: 'Verified decision behavior' });
  const decisionFooter = cards
    .nth(0)
    .getByRole('link', { name: 'Inspect the decisions', exact: true })
    .locator('..');
  const checksBounds = (await decisionChecks.boundingBox())!;
  expect(
    (await decisionFooter.boundingBox())!.y - checksBounds.y - checksBounds.height,
  ).toBeCloseTo(24, 0);
  await expect(cards.nth(1)).not.toContainText('Follow successive requests');
  await expect(cards.nth(1).locator('[data-conversation-message="assistant"]')).not.toContainText(
    'Saved the project foundation.',
  );
  const decisionAction = await cards
    .nth(0)
    .getByRole('link', { name: 'Inspect the decisions', exact: true })
    .boundingBox();
  const journeyAction = await cards
    .nth(1)
    .getByRole('link', { name: 'Explore scripted journeys', exact: true })
    .boundingBox();
  expect(decisionAction!.y + decisionAction!.height).toBeCloseTo(
    journeyAction!.y + journeyAction!.height,
    0,
  );
  await expect(
    cards.nth(1).getByRole('link', { name: 'Explore scripted journeys', exact: true }),
  ).toHaveAttribute('href', toPublicPath('/evidence/journeys/'));
  await page.setViewportSize({ width: 320, height: 1000 });
  const widths = await cards.evaluateAll((elements) =>
    elements.map((element) => element.getBoundingClientRect().width),
  );
  expect(new Set(widths).size).toBe(1);
  const mobileSummary = (await decisionSummary.boundingBox())!;
  expect(
    (await decisionChecks.boundingBox())!.y - mobileSummary.y - mobileSummary.height,
  ).toBeCloseTo(16, 0);
  expect((await request.boundingBox())!.height).toBe(24);
  expect(await request.evaluate((element) => element.scrollHeight <= element.clientHeight)).toBe(
    true,
  );
  expect(await reply.evaluate((element) => element.scrollHeight <= element.clientHeight)).toBe(
    true,
  );
  for (const file of await changedFiles.all()) {
    const name = file.locator('code');
    await expect(name).toBeVisible();
    expect(await name.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  }
});

test.describe('video walkthrough', () => {
  const walkthrough = {
    route: '/',
    title: 'Install and use the skill',
    triggerLabel: 'Watch setup video',
    videoId: 'E_tNXGIyv-0',
    coverName: 'skill-installation',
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

  test('releases the player on client navigation and enhances both walkthroughs after returning', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(toPublicPath('/'));
    const setup = page.getByRole('button', { name: 'Watch setup video', exact: true });
    await setup.click();
    const dialog = page.getByRole('dialog', { name: 'Install and use the skill', exact: true });
    await dialog
      .getByRole('button', { name: 'Play Install and use the skill', exact: true })
      .click();
    await expect(dialog.getByTitle('Install and use the skill', { exact: true })).toBeVisible();
    const oldPlayer = await dialog
      .getByTitle('Install and use the skill', { exact: true })
      .elementHandle();
    expect(oldPlayer).not.toBeNull();
    // trigger real client navigation programmatically while the modal makes background links inert
    await page
      .getByRole('navigation', { name: 'Primary navigation', includeHidden: true })
      .getByRole('link', { name: 'How it works', exact: true, includeHidden: true })
      .evaluate((link: HTMLAnchorElement) => link.click());
    await expect(page).toHaveURL(toPublicPath('/how-it-works/'));
    expect(await oldPlayer.evaluate((element) => element.isConnected)).toBe(false);
    await expect(page.locator('iframe')).toHaveCount(0);
    const contextVideo = page.getByRole('button', { name: 'Watch the workflow', exact: true });
    await contextVideo.click();
    const contextDialog = page.getByRole('dialog', {
      name: 'Keep project context in Git with moldea',
      exact: true,
    });
    await contextDialog
      .getByRole('button', { name: 'Play Keep project context in Git with moldea', exact: true })
      .click();
    await expect(contextDialog.getByTitle('Keep project context in Git with moldea')).toBeVisible();
    await contextDialog.getByRole('button', { name: 'Close dialog', exact: true }).click();
    await expect(contextDialog).toBeHidden();
    await expect(page.locator('iframe')).toHaveCount(0);
    await page.goBack();
    await setup.click();
    await expect(dialog.getByTitle('Install and use the skill', { exact: true })).toHaveCount(0);
    await dialog
      .getByRole('button', { name: 'Play Install and use the skill', exact: true })
      .click();
    await expect(dialog.getByTitle('Install and use the skill', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page.locator('iframe')).toHaveCount(0);
  });

  test('dismisses a video on its desktop backdrop', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(toPublicPath('/'));
    const trigger = page.getByRole('button', { name: 'Watch setup video', exact: true });
    await trigger.click();
    await page.getByRole('button', { name: 'Play Install and use the skill', exact: true }).click();
    await expect(page.getByTitle('Install and use the skill', { exact: true })).toBeVisible();
    await page.mouse.click(1, 1);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('iframe')).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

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

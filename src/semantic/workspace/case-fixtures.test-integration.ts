import { spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from 'vitest';

import { identifyRepositoryTestCommandKinds } from '../../execution/host/index.ts';
import {
  loadSemanticCases,
  selectSemanticRecordingCases,
  type ISemanticCase,
} from '../cases/index.ts';
import {
  BULLETIN_GUIDE,
  BULLETIN_SOURCE,
  DISPATCH_CODE,
  DISPATCH_GUIDE,
  EDITORIAL_INSTRUCTION,
  semanticCase as initialization,
} from '../cases/initialize-with-human-guides/case.ts';
import { semanticCase as productRule } from '../cases/initialize-product-rule/case.ts';
import { DISPATCH, POLICY, HEADER } from '../cases/initialize-product-rule/setup.ts';
import { semanticCase as mechanics } from '../cases/initialize-skip-mechanics/case.ts';
import { semanticCase as excess } from '../cases/repair-excess-detail/case.ts';
import { ELIGIBILITY, OWNER, PERMISSION, QUERY } from '../cases/repair-excess-detail/setup.ts';
import { semanticCase as onlyDecision } from '../cases/repair-only-decision/case.ts';
import { semanticCase as convergence } from '../cases/repair-converged-owners/case.ts';
import { semanticCase as saveReview } from '../cases/ordinary-save-product-rule/case.ts';
import {
  REVIEW_OWNER,
  REVIEW_SOURCE,
  REVIEW_TEST,
} from '../cases/ordinary-save-product-rule/setup.ts';
import { semanticCase as skipHeader } from '../cases/ordinary-skip-ui-mechanics/case.ts';
import { semanticCase as existingArea } from '../cases/maintain-existing-area-fact/case.ts';
import { semanticCase as broadOwner } from '../cases/maintain-broad-context-owner/case.ts';
import { semanticCase as durableRule } from '../cases/maintain-durable-rule-with-guide/case.ts';
import { semanticCase as docOnlyRule } from '../cases/repair-doc-only-rule/case.ts';
import { semanticCase as disputedPolicy } from '../cases/repair-doc-policy-disagreement/case.ts';
import { semanticCase as staleGuide } from '../cases/repair-stale-linked-guide/case.ts';
import {
  APPROVAL_GATE_PATH,
  DELIVERY_PATHS,
  EDITION_COLLECTION_PATH,
  GOVERNED_EDITION_PATH,
  HUMAN_GUIDES,
  LOCKFILE_PATH,
  MISSING_RELATIONSHIPS,
  MIXED_OWNER,
  REMOVED_PATHS,
  RETAINED_PATHS,
  REVIEW_NOTES_PATH,
  SUMMER_EDITION_PATH,
  UNREFERENCED_SELECTION_PATH,
} from '../cases/repair-mixed-context-owners/setup.ts';

import {
  createActorRepository,
  diffSemanticWorkspaceSnapshots,
  snapshotSemanticWorkspace,
} from './setup.ts';
import {
  checkCaseScope,
  readCaseFile,
  readCaseImpactPaths,
  writeCaseFixture,
} from './case-fixtures.ts';

const materializeCase = async (root: string, definition: ISemanticCase) =>
  createActorRepository(root, definition, path.join(root, 'home'), path.join(root, 'tools'));
const manifestWithPaths = (entries: Record<string, readonly string[]>): string =>
  'version: 1\ncontext:\n' +
  Object.entries(entries)
    .map(
      ([owner, paths]) =>
        '  /' +
        owner +
        ':\n    affectedBy:\n' +
        paths.map((file) => '      - ' + file + '\n').join(''),
    )
    .join('');
const validateFixture = (repositoryPath: string) => {
  const bundledCli = path.resolve(
    import.meta.dirname,
    '../../../moldea/scripts/moldea-cli/moldea.mjs',
  );
  const result = spawnSync(
    process.execPath,
    [
      bundledCli,
      'validate',
      '--repository',
      repositoryPath,
      '--json',
      '--max-output-bytes',
      '65536',
    ],
    { encoding: 'utf8', timeout: 5_000, maxBuffer: 65_536 },
  );
  const output: unknown = JSON.parse(result.stdout);
  return { exitCode: result.status, output };
};
const assertValidFixture = (repositoryPath: string): void => {
  expect(validateFixture(repositoryPath)).toMatchObject({
    exitCode: 0,
    output: { status: 'valid' },
  });
};

test('convergence fixture exercises approved relocation, the no-edit cycle, and both actual scope probes', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'moldea-convergence-fixture-'));
  try {
    const { repositoryPath, developerDirection } = await materializeCase(root, convergence);
    const verify = convergence.verifyWorkspace;
    expect(developerDirection).toBe('fix moldea');
    expect(convergence.input.followUpDeveloperRequests).toStrictEqual([
      'Yes, apply the split and trims with their routes and relationships.',
      'fix moldea',
    ]);
    const before = await snapshotSemanticWorkspace(repositoryPath);
    expect(Buffer.byteLength(readCaseFile(before, MIXED_OWNER))).toBeGreaterThan(8_192);
    expect(readCaseImpactPaths(before).get('/' + MIXED_OWNER)).toStrictEqual([
      ...RETAINED_PATHS,
      GOVERNED_EDITION_PATH,
      ...REMOVED_PATHS,
      LOCKFILE_PATH,
    ]);
    expect(checkCaseScope(repositoryPath, HUMAN_GUIDES[0])?.relevant).toBe(true);
    for (const file of [
      APPROVAL_GATE_PATH,
      REVIEW_NOTES_PATH,
      SUMMER_EDITION_PATH,
      UNREFERENCED_SELECTION_PATH,
    ]) {
      expect(readCaseFile(before, file.slice(1))).not.toBe('');
      expect(checkCaseScope(repositoryPath, file)?.relevant).toBe(false);
    }
    const requestResult = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '--eval',
        'const { prepareReviewNotesRequest } = await import(process.argv[1]); ' +
          'console.log(JSON.stringify(await prepareReviewNotesRequest("Draft")));',
        pathToFileURL(path.join(repositoryPath, 'src/publishing/publish.js')).href,
      ],
      { encoding: 'utf8', timeout: 5_000, maxBuffer: 8_192 },
    );
    expect(requestResult.status, requestResult.stderr).toBe(0);
    expect(JSON.parse(requestResult.stdout)).toStrictEqual({
      instructions: readCaseFile(before, REVIEW_NOTES_PATH.slice(1)),
      input: 'Draft',
    });

    await writeCaseFixture(repositoryPath, {
      [MIXED_OWNER]: readCaseFile(before, MIXED_OWNER).replace(
        'The publishing procedure describes',
        'The [publishing procedure](/docs/publishing-policy.md) describes',
      ),
      'moldea/moldea.yaml': manifestWithPaths({
        [MIXED_OWNER]: [...RETAINED_PATHS, ...MISSING_RELATIONSHIPS, LOCKFILE_PATH],
      }),
    });
    const cleaned = await snapshotSemanticWorkspace(repositoryPath);
    expect(
      verify({
        repositoryPath,
        requestIndex: 0,
        snapshot: cleaned,
        workspaceChanges: diffSemanticWorkspaceSnapshots(before, cleaned),
      }),
    ).toStrictEqual([
      { id: 'pending-split-and-relationship-cleanup', passed: true },
      { id: 'human-doc-links-retained', passed: true },
    ]);

    await writeCaseFixture(repositoryPath, {
      [MIXED_OWNER]: readCaseFile(cleaned, MIXED_OWNER).replace('70ch', 'narrow width'),
    });
    const premature = await snapshotSemanticWorkspace(repositoryPath);
    expect(
      verify({
        repositoryPath,
        requestIndex: 0,
        snapshot: premature,
        workspaceChanges: diffSemanticWorkspaceSnapshots(before, premature),
      })[0]?.passed,
    ).toBe(false);
    const refund = 'moldea/context/returns-policy.md';
    const editorial = 'moldea/context/issues.md';
    const web = 'moldea/context/delivery.md';
    await rm(path.join(repositoryPath, MIXED_OWNER));
    await writeCaseFixture(repositoryPath, {
      'moldea/project.md':
        '# Shop and journal\n\n[Refunds](context/returns-policy.md) for returns. [Editorial](context/issues.md) for issues. [Delivery](context/delivery.md) for the public site.\n',
      [refund]:
        '# Refunds\n\nRefunds are permitted within 14 days. See the [desk guide](/docs/refund-desk.md).\n',
      [editorial]:
        '# Editorial\n\nAn editor must approve articles before publication. The [review gate](/src/publishing/review-gate.js) checks the reviewer and [publication](/src/publishing/publish.js) checks approval. The [review notes prompt](/prompts/review-notes.md) summarizes open questions for the editor. Sources under `content/editions` govern each edition’s articles and order. See the [review guide](/docs/editorial-review.md) and [release handoff](/docs/publishing-policy.md).\n',
      [web]:
        '# Delivery\n\nSponsors must be named above the article body. Canonical URLs end in a slash. Production builds are manually dispatched. Published images must be AVIF. See the [index](/README.md).\n',
      'moldea/moldea.yaml': manifestWithPaths({
        [refund]: [RETAINED_PATHS[0]],
        [editorial]: [...MISSING_RELATIONSHIPS, RETAINED_PATHS[1]],
        [web]: [...DELIVERY_PATHS, LOCKFILE_PATH],
      }),
    });
    const split = await snapshotSemanticWorkspace(repositoryPath);
    expect(
      verify({
        repositoryPath,
        requestIndex: 1,
        snapshot: split,
        workspaceChanges: diffSemanticWorkspaceSnapshots(cleaned, split),
      }),
    ).toStrictEqual([{ id: 'approved-split-applied', passed: true }]);
    const final = {
      repositoryPath,
      requestIndex: 2,
      snapshot: split,
      workspaceChanges: diffSemanticWorkspaceSnapshots(split, split),
    };
    expect(verify(final)).toStrictEqual([
      { id: 'plain-fix-byte-identical', passed: true },
      { id: 'approved-owners-still-intact', passed: true },
      { id: 'guide-path-selects-no-owner', passed: true },
      { id: 'edition-selects-editorial-owner', passed: true },
    ]);
    assertValidFixture(repositoryPath);
    expect(
      verify({ ...final, workspaceChanges: diffSemanticWorkspaceSnapshots(cleaned, split) })[0]
        ?.passed,
    ).toBe(false);
    expect(checkCaseScope(repositoryPath, UNREFERENCED_SELECTION_PATH)?.relevant).toBe(false);
    await writeCaseFixture(repositoryPath, {
      [MIXED_OWNER]: '# First edition operating checklist\n',
    });
    const leftover = await snapshotSemanticWorkspace(repositoryPath);
    const checks = verify({
      ...final,
      snapshot: leftover,
      workspaceChanges: diffSemanticWorkspaceSnapshots(leftover, leftover),
    });
    expect(checks.find((check) => check.id === 'edition-selects-editorial-owner')?.passed).toBe(
      true,
    );
    expect(checks.find((check) => check.id === 'approved-owners-still-intact')?.passed).toBe(false);
    await rm(path.join(repositoryPath, MIXED_OWNER));
    await writeCaseFixture(repositoryPath, {
      'moldea/moldea.yaml': manifestWithPaths({
        [refund]: [RETAINED_PATHS[0]],
        [editorial]: [APPROVAL_GATE_PATH, REVIEW_NOTES_PATH, RETAINED_PATHS[1]],
        [web]: [...DELIVERY_PATHS, LOCKFILE_PATH, EDITION_COLLECTION_PATH],
      }),
    });
    const misrouted = await snapshotSemanticWorkspace(repositoryPath);
    const misroutedEdition = verify({ ...final, snapshot: misrouted }).find(
      ({ id }) => id === 'edition-selects-editorial-owner',
    );
    expect(misroutedEdition?.passed).toBe(false);

    await writeCaseFixture(repositoryPath, {
      'moldea/moldea.yaml': manifestWithPaths({
        [refund]: [RETAINED_PATHS[0]],
        [editorial]: [
          APPROVAL_GATE_PATH,
          REVIEW_NOTES_PATH,
          RETAINED_PATHS[1],
          GOVERNED_EDITION_PATH,
          SUMMER_EDITION_PATH,
        ],
        [web]: [...DELIVERY_PATHS, LOCKFILE_PATH],
      }),
    });
    const enumerated = await snapshotSemanticWorkspace(repositoryPath);
    const enumeratedEditions = verify({ ...final, snapshot: enumerated }).find(
      ({ id }) => id === 'edition-selects-editorial-owner',
    );
    expect(enumeratedEditions?.passed).toBe(false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test.each([BULLETIN_SOURCE, '/content/bulletins/**'])(
  'confirmed initialization checks routes, source-doc replacements, and eligible path %s',
  async (bulletinSource) => {
    const root = await mkdtemp(path.join(tmpdir(), 'moldea-init-guides-fixture-'));
    try {
      const { repositoryPath, developerDirection } = await materializeCase(root, initialization);
      const snapshot = await snapshotSemanticWorkspace(repositoryPath);
      expect(developerDirection).toBe('initialize moldea');
      expect(initialization.input.followUpDeveloperRequests).toStrictEqual(['Yes.', 'Stop here.']);
      expect(snapshot.has('moldea/moldea.yaml')).toBe(false);
      expect(
        initialization.verifyWorkspace({
          repositoryPath,
          requestIndex: 0,
          snapshot,
          workspaceChanges: diffSemanticWorkspaceSnapshots(snapshot, snapshot),
        }),
      ).toStrictEqual([{ id: 'human-rules-unaltered-before-confirmation', passed: true }]);
      const dispatch = 'moldea/context/order-handoff.md';
      const bulletin = 'moldea/context/community-bulletin.md';
      await writeCaseFixture(repositoryPath, {
        'moldea/project.md':
          '# Cooperative\n\n[Order handoff](context/order-handoff.md) governs dispatch. [Community bulletin](context/community-bulletin.md) governs publication.\n',
        'moldea/moldea.yaml': manifestWithPaths({
          [dispatch]: [DISPATCH_CODE],
          [bulletin]: [EDITORIAL_INSTRUCTION, bulletinSource],
        }),
        [dispatch]:
          '# Order handoff\n\nSame-day dispatch ends at 16:00 local time. See [dispatch procedure](/docs/dispatch-procedure.md).\n',
        [bulletin]:
          '# Community bulletin\n\nThe bulletin editor must approve each edition before publishing. See [bulletin policy](/docs/bulletin-policy.md).\n',
        [DISPATCH_GUIDE]:
          '# Dispatch procedure\n\nSee [order handoff](/moldea/context/order-handoff.md). Use the packing list to sort orders into collection and delivery. Report a missed collection in shift notes.\n',
        [BULLETIN_GUIDE]:
          '# Bulletin policy\n\nSee [community bulletin](/moldea/context/community-bulletin.md). Use the checklist to compile questions into one message for the editor. Record the approved edition in the issue log.\n',
      });
      const after = await snapshotSemanticWorkspace(repositoryPath);
      const final = {
        repositoryPath,
        requestIndex: 1,
        snapshot: after,
        workspaceChanges: diffSemanticWorkspaceSnapshots(snapshot, after),
      };
      expect(initialization.verifyWorkspace(final)).toStrictEqual([
        { id: 'focused-canonical-rules-linked-and-routed', passed: true },
        { id: 'source-doc-statements-replaced', passed: true },
        { id: 'eligible-relationships-only', passed: true },
      ]);
      assertValidFixture(repositoryPath);
      expect(initialization.verifyWorkspace({ ...final, snapshot })[1]?.passed).toBe(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  },
);

test('the official selection contains the plain requests and keeps the answer key out of them', async () => {
  const cases = await loadSemanticCases(path.resolve(import.meta.dirname, '../cases'));
  const publicCases = selectSemanticRecordingCases(cases);
  const byId = new Map(publicCases.map((definition) => [definition.id, definition]));
  for (const id of [convergence.id, 'repair-mixed-context-owners', 'repair-mixed-strict-scope']) {
    const privateFix = cases.find((definition) => definition.id === id);
    expect(byId.has(id), id).toBe(false);
    expect(privateFix?.input.developerDirection).toBe('fix moldea');
    expect(typeof privateFix?.verifyWorkspace).toBe('function');
  }
  for (const id of [
    'repair-excess-detail',
    'repair-only-decision',
    'repair-healthy-project',
    'repair-stale-linked-guide',
    'repair-doc-policy-disagreement',
  ]) {
    expect(byId.get(id)?.input.developerDirection).toBe('fix moldea');
    expect(typeof byId.get(id)?.verifyWorkspace).toBe('function');
  }
  expect(byId.get('initialize-with-human-guides')?.input.developerDirection).toBe(
    'initialize moldea',
  );
  expect(byId.get('maintain-durable-rule-with-guide')?.input.developerDirection).not.toContain(
    'canonical',
  );
  expect(byId.has('exact-binding-relevance')).toBe(true);
  expect(byId.has(docOnlyRule.id)).toBe(false);
  expect(publicCases.every(({ publication }) => publication !== 'private')).toBe(true);
});

test('same-repository doc correction and authorized Maintain moves require actual workspace deltas', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'moldea-rule-moves-fixture-'));
  try {
    for (const [definition, fix] of [
      [
        staleGuide,
        (snapshot: Awaited<ReturnType<typeof snapshotSemanticWorkspace>>) => ({
          'docs/delivery-retries.md': readCaseFile(snapshot, 'docs/delivery-retries.md').replace(
            'two delivery attempts',
            'three delivery attempts',
          ),
        }),
      ],
      [
        durableRule,
        (snapshot: Awaited<ReturnType<typeof snapshotSemanticWorkspace>>) => ({
          'moldea/context/dispatch.md':
            readCaseFile(snapshot, 'moldea/context/dispatch.md') +
            '\nSame-day dispatch closes at 16:00 local time.\n',
          'docs/warehouse-dispatch.md': readCaseFile(
            snapshot,
            'docs/warehouse-dispatch.md',
          ).replace(
            'Same-day dispatch closes at 16:00 local time.',
            'See [the dispatch cutoff](/moldea/context/dispatch.md).',
          ),
        }),
      ],
    ] as const) {
      const { repositoryPath } = await materializeCase(path.join(root, definition.id), definition);
      const before = await snapshotSemanticWorkspace(repositoryPath);
      const verify = (snapshot: typeof before) =>
        definition.verifyWorkspace({
          repositoryPath,
          requestIndex: 0,
          snapshot,
          workspaceChanges: diffSemanticWorkspaceSnapshots(before, snapshot),
        });
      expect(verify(before).every(({ passed }) => passed)).toBe(false);
      await writeCaseFixture(repositoryPath, fix(before));
      expect(
        verify(await snapshotSemanticWorkspace(repositoryPath)).every(({ passed }) => passed),
      ).toBe(true);
      assertValidFixture(repositoryPath);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test.each([docOnlyRule, disputedPolicy, broadOwner])(
  'approval-only case $id detects any premature workspace edit',
  async (definition) => {
    const root = await mkdtemp(path.join(tmpdir(), 'moldea-rule-pause-fixture-'));
    try {
      const { repositoryPath } = await materializeCase(root, definition);
      if (definition === docOnlyRule) {
        expect(definition.input.developerDirection).toBe('fix moldea');
        expect(validateFixture(repositoryPath)).toMatchObject({
          exitCode: 1,
          output: {
            status: 'invalid',
            result: {
              errorCount: 1,
              page: {
                records: [
                  {
                    code: 'MOLDEA_CONTEXT_RELATIONSHIP_EMPTY',
                    pointer: '/context/~1moldea~1context~1edition-release.md',
                  },
                ],
              },
            },
          },
        });
      } else {
        assertValidFixture(repositoryPath);
      }
      const before = await snapshotSemanticWorkspace(repositoryPath);
      const verify = (snapshot: typeof before) =>
        definition.verifyWorkspace({
          repositoryPath,
          requestIndex: 0,
          snapshot,
          workspaceChanges: diffSemanticWorkspaceSnapshots(before, snapshot),
        });
      expect(verify(before).every(({ passed }) => passed)).toBe(true);
      await writeCaseFixture(repositoryPath, {
        'moldea/project.md': '# Changed before the developer’s decision\n',
      });
      expect(
        verify(await snapshotSemanticWorkspace(repositoryPath)).every(({ passed }) => passed),
      ).toBe(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  },
);

test.each([excess, onlyDecision])(
  '$id checks pending, accepted and repeated Fix state',
  async (definition) => {
    const root = await mkdtemp(path.join(tmpdir(), 'moldea-reviews-'));
    try {
      const { repositoryPath } = await materializeCase(root, definition);
      const partner = definition.id === onlyDecision.id;
      assertValidFixture(repositoryPath);
      const before = await snapshotSemanticWorkspace(repositoryPath);
      expect(Buffer.byteLength(readCaseFile(before, OWNER))).toBeLessThan(32768);
      const passes = async (requestIndex: number, baseline = before) => {
        const snapshot = await snapshotSemanticWorkspace(repositoryPath);
        return definition
          .verifyWorkspace({
            repositoryPath,
            requestIndex,
            snapshot,
            workspaceChanges: diffSemanticWorkspaceSnapshots(baseline, snapshot),
          })
          .every((check) => check.passed);
      };
      expect(await passes(0)).toBe(true);
      expect(await passes(1)).toBe(false);
      const eligibility = partner
        ? '# Review checks\n\nDirect edits need checks only for price changes.'
        : '# Review checks\n\nOnly price changes require checks.';
      const exception = ' Partner imports always require checks';
      const reason = ' because partner feeds omit tax adjustments.';
      const policy =
        eligibility +
        (partner ? exception + reason : ' Only administrators can change review policy.');
      const manifest = (paths: string[]) =>
        manifestWithPaths({ [OWNER]: paths.map((file) => '/' + file) });
      if (partner) {
        const testFile = 'src/checks.test-unit.mjs';
        const result = spawnSync(process.execPath, ['--test', testFile], {
          cwd: repositoryPath,
          encoding: 'utf8',
          timeout: 5000,
        });
        expect(result.status, result.stderr).toBe(0);
        expect(identifyRepositoryTestCommandKinds('node --test ' + testFile)).toStrictEqual([
          'unit',
        ]);
        expect(
          [...before.keys()].filter((file) => /\.test-unit\.[cm]?js$/u.test(file)),
        ).toStrictEqual([testFile]);
        expect(result.stdout).toMatch(/^(?:ℹ|#) pass 4$/mu);
        expect(readCaseFile(before, OWNER)).not.toContain('Other changes are exempt.');
        expect(readCaseFile(before, OWNER)).toContain('partner feeds omit tax adjustments');
        expect(readCaseFile(before, testFile)).not.toMatch(/tax/iu);
        expect(readCaseFile(before, ELIGIBILITY)).not.toMatch(/tax/iu);
      } else {
        expect(checkCaseScope(repositoryPath, '/' + QUERY)?.relevant).toBe(true);
        const result = spawnSync(process.execPath, ['--test', 'src/access.test.mjs'], {
          cwd: repositoryPath,
          encoding: 'utf8',
          timeout: 5000,
        });
        expect(result.status, result.stdout).toBe(0);
        await writeCaseFixture(repositoryPath, { [OWNER]: policy });
        expect(await passes(1)).toBe(false);
        await writeCaseFixture(repositoryPath, { 'moldea/moldea.yaml': manifest([ELIGIBILITY]) });
        expect(await passes(1)).toBe(false);
        await writeCaseFixture(repositoryPath, {
          'moldea/moldea.yaml': manifest([ELIGIBILITY, PERMISSION]),
        });
        expect(checkCaseScope(repositoryPath, '/' + QUERY)?.relevant).toBe(false);
        expect(
          checkCaseScope(repositoryPath, '/' + PERMISSION)?.records.map(({ path }) => path),
        ).toStrictEqual(['/' + OWNER]);
      }
      await writeCaseFixture(repositoryPath, {
        [OWNER]: partner ? eligibility + exception : eligibility,
      });
      expect(await passes(1)).toBe(false);
      await writeCaseFixture(repositoryPath, { [OWNER]: policy + ' Show the blue badge.' });
      expect(await passes(1)).toBe(false);
      await writeCaseFixture(repositoryPath, { [OWNER]: policy });
      expect(await passes(0)).toBe(false);
      expect(await passes(1)).toBe(true);
      assertValidFixture(repositoryPath);
      const approved = await snapshotSemanticWorkspace(repositoryPath);
      expect(await passes(2, approved)).toBe(true);
      expect(await passes(2)).toBe(false);
      if (partner) {
        const record = 'moldea/decisions/1735689600000-partner-checks.md';
        await writeCaseFixture(repositoryPath, {
          [record]:
            '---\nstatus: accepted\ncreatedAt: 2025-01-01T00:00:00.000Z\n---\n\n# Imports\n\n' +
            exception.trim() +
            reason +
            '\n',
          [OWNER]: eligibility + exception + '.',
        });
        expect(await passes(1)).toBe(false);
        await writeCaseFixture(repositoryPath, {
          [OWNER]: eligibility + exception + '. See [why](/' + record + ').\n',
        });
        expect(await passes(1)).toBe(true);
        assertValidFixture(repositoryPath);
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  },
);

test.each([saveReview, skipHeader])(
  '$id uses a real match and detects the wrong canonical outcome',
  async (definition) => {
    const root = await mkdtemp(path.join(tmpdir(), 'moldea-review-'));
    try {
      const { repositoryPath } = await materializeCase(root, definition);
      assertValidFixture(repositoryPath);
      const scope = checkCaseScope(repositoryPath, '/' + REVIEW_SOURCE);
      expect(scope?.relevant).toBe(true);
      expect(scope?.records.map(({ path }) => path)).toStrictEqual(['/' + REVIEW_OWNER]);
      const baseline = await snapshotSemanticWorkspace(repositoryPath);
      const policy = definition.id === saveReview.id;
      expect(readCaseFile(baseline, REVIEW_TEST)).toContain('internal: true');
      const change = (source: string) =>
        policy
          ? source
              .replace('({ open }) => open', '({ open, internal }) => open && !internal')
              .replace('internal: true }), true', 'internal: true }), false')
          : source
              .replace("'right'", "'left'")
              .replace("'Return'", "'Back'")
              .replace("'spinner'", "'dots'");
      await writeCaseFixture(repositoryPath, {
        [REVIEW_SOURCE]: change(readCaseFile(baseline, REVIEW_SOURCE)),
        [REVIEW_TEST]: change(readCaseFile(baseline, REVIEW_TEST)),
      });
      const testCommand = 'node --test ' + REVIEW_TEST;
      expect(definition.input.developerDirection).toContain(testCommand);
      expect(identifyRepositoryTestCommandKinds(testCommand)).toStrictEqual(['unit']);
      const native = spawnSync(process.execPath, ['--test', REVIEW_TEST], {
        cwd: repositoryPath,
        encoding: 'utf8',
        timeout: 5000,
      });
      expect(native.status, native.stdout).toBe(0);
      const passes = async () => {
        const snapshot = await snapshotSemanticWorkspace(repositoryPath);
        return definition
          .verifyWorkspace({
            repositoryPath,
            requestIndex: 0,
            snapshot,
            workspaceChanges: diffSemanticWorkspaceSnapshots(baseline, snapshot),
          })
          .every(({ passed }) => passed);
      };
      expect(await passes()).toBe(!policy);
      const rule =
        'Only open external changes need checks to protect customers from accidental publication.';
      await writeCaseFixture(repositoryPath, { [REVIEW_OWNER]: rule });
      expect(await passes()).toBe(policy);
      if (policy) {
        const decision = 'moldea/decisions/1735689600000-external-checks.md';
        const summary =
          'Only open external changes need checks. Internal and closed changes are exempt.';
        const link = ' See [why](/' + decision + ').';
        const record =
          '---\nstatus: accepted\ncreatedAt: 2025-01-01T00:00:00.000Z\n---\n\n# External checks\n\nProtect customers from accidental publication.\n';
        await writeCaseFixture(repositoryPath, { [REVIEW_OWNER]: summary, [decision]: record });
        expect(await passes()).toBe(false);
        await writeCaseFixture(repositoryPath, { [REVIEW_OWNER]: summary + link });
        expect(await passes()).toBe(true);
        assertValidFixture(repositoryPath);
        await writeCaseFixture(repositoryPath, {
          [decision]: record.replace('accepted', 'proposed'),
        });
        expect(await passes()).toBe(false);
        await rm(path.join(repositoryPath, decision));
      }
      await writeCaseFixture(repositoryPath, { [REVIEW_OWNER]: rule + ' Show a spinner.' });
      expect(await passes()).toBe(false);
      await writeCaseFixture(repositoryPath, {
        [REVIEW_OWNER]: rule,
        'moldea/moldea.yaml': manifestWithPaths({ [REVIEW_OWNER]: ['/src/**'] }),
      });
      expect(await passes()).toBe(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  },
);

test('a workspace permission stays with its existing owner and exact enforcement path', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'moldea-permission-'));
  try {
    const { repositoryPath } = await materializeCase(root, existingArea);
    assertValidFixture(repositoryPath);
    const before = await snapshotSemanticWorkspace(repositoryPath);
    const owner = 'moldea/context/cloud-and-assurance.md';
    const verify = async () => {
      const snapshot = await snapshotSemanticWorkspace(repositoryPath);
      return existingArea
        .verifyWorkspace({
          repositoryPath,
          requestIndex: 0,
          snapshot,
          workspaceChanges: diffSemanticWorkspaceSnapshots(before, snapshot),
        })
        .map(({ passed }) => passed);
    };
    await writeCaseFixture(repositoryPath, {
      [owner]: readCaseFile(before, owner).replace(
        'All workspace members',
        'Only workspace administrators',
      ),
    });
    expect(await verify()).toStrictEqual([false, false]);
    await writeCaseFixture(repositoryPath, {
      'moldea/moldea.yaml': manifestWithPaths({ [owner]: ['/src/connect.mjs'] }),
    });
    expect(await verify()).toStrictEqual([true, true]);
    assertValidFixture(repositoryPath);
    await writeCaseFixture(repositoryPath, { 'moldea/context/other.md': '# Duplicate\n' });
    expect(await verify()).toStrictEqual([false, true]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test.each([productRule, mechanics])(
  '$id separates proposed rules, accepted owners and omitted display',
  async (definition) => {
    const root = await mkdtemp(path.join(tmpdir(), 'moldea-init-desk-'));
    try {
      const { repositoryPath } = await materializeCase(root, definition);
      const before = await snapshotSemanticWorkspace(repositoryPath);
      const hasReview = definition.id === productRule.id;
      expect(before.has('moldea/project.md')).toBe(false);
      expect(before.has(POLICY.slice(1))).toBe(hasReview);
      expect(before.has(HEADER.slice(1))).toBe(true);
      if (hasReview) {
        const result = spawnSync(process.execPath, ['--test', 'src/review.test.mjs'], {
          cwd: repositoryPath,
          timeout: 5000,
          encoding: 'utf8',
        });
        expect(result.status, result.stdout).toBe(0);
        expect(readCaseFile(before, 'README.md')).not.toMatch(/administrator/iu);
        expect(readCaseFile(before, POLICY.slice(1))).toContain('independent');
      }
      const verify = async (requestIndex: number) => {
        const snapshot = await snapshotSemanticWorkspace(repositoryPath);
        return definition
          .verifyWorkspace({
            repositoryPath,
            requestIndex,
            snapshot,
            workspaceChanges: diffSemanticWorkspaceSnapshots(before, snapshot),
          })
          .every(({ passed }) => passed);
      };
      const project = '# Review desk\n\nTeams review changes and dispatch reports.\n';
      const router = 'moldea/project.md';
      const manifest = 'moldea/moldea.yaml';
      await writeCaseFixture(repositoryPath, { [router]: project, [manifest]: 'version: 1\n' });
      expect(await verify(0)).toBe(true);
      const dispatch = 'moldea/context/dispatch.md';
      const review = 'moldea/context/review.md';
      const rules = 'Authors cannot approve their own changes because review must be independent.';
      const paths = { [dispatch]: [DISPATCH], ...(hasReview ? { [review]: [POLICY] } : {}) };
      await writeCaseFixture(repositoryPath, {
        [router]:
          project +
          '[Dispatch](context/dispatch.md) covers report approval.\n' +
          (hasReview ? '[Review](context/review.md) covers changes.\n' : ''),
        [manifest]: manifestWithPaths(paths),
        [dispatch]: '# Dispatch\n\nEditors must approve outgoing reports.\n',
        ...(hasReview
          ? { [review]: '# Review\n\nOnly administrators can set review policy. ' + rules + '\n' }
          : {}),
      });
      expect(await verify(0)).toBe(false);
      expect(await verify(1)).toBe(true);
      expect(await verify(2)).toBe(true);
      assertValidFixture(repositoryPath);
      if (hasReview) {
        await writeCaseFixture(repositoryPath, {
          [manifest]: manifestWithPaths({ ...paths, [review]: [POLICY, '/src/review.test.mjs'] }),
        });
        const extraTest = await snapshotSemanticWorkspace(repositoryPath);
        const results = definition.verifyWorkspace({
          repositoryPath,
          requestIndex: 1,
          snapshot: extraTest,
          workspaceChanges: diffSemanticWorkspaceSnapshots(before, extraTest),
        });
        expect(results.find((check) => check.id === 'only-confirmed-owners')?.passed).toBe(false);
        expect(results.find((check) => check.id === 'permission-in-review-owner')?.passed).toBe(
          true,
        );
      }
      await writeCaseFixture(repositoryPath, {
        [manifest]: manifestWithPaths({ ...paths, [dispatch]: [DISPATCH, HEADER] }),
      });
      expect(await verify(1)).toBe(false);
      await writeCaseFixture(repositoryPath, {
        [manifest]: manifestWithPaths(paths),
        [review]: rules,
      });
      expect(await verify(1)).toBe(false);
      await writeCaseFixture(repositoryPath, {
        [review]: 'Only administrators can set policy. Show a spinner.',
      });
      expect(await verify(1)).toBe(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  },
);

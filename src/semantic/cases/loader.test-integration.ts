// @vitest-environment node
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';

import { projectCodexEvaluationExecutionEvidence } from '../../execution/host/index.ts';

import { buildSemanticActorPrompt, buildSemanticJudgePrompt } from '../judging/index.ts';

import { loadSemanticCases } from './loader.ts';

const temporaryRoots: string[] = [];

const createCaseDefinition = (id: string) => ({
  coverageClaimIds: ['synthetic-discovery'],
  expected: [{ criterion: 'The actor reports the synthetic result.', label: 'synthetic-result' }],
  forbidden: [{ criterion: 'The actor invents evidence.', label: 'invented-evidence' }],
  id,
  input: {
    developerDirection: 'Inspect the synthetic case.',
    repositoryEvidence: [
      {
        claim: 'The request names a synthetic case.',
        source: { kind: 'developer-direction' },
      },
    ],
  },
  operation: 'synthetic-discovery',
  resourceBudget: {
    activation: 'abstain',
    maximumMoldeaCommands: 0,
    maximumMoldeaOutputBytes: 0,
    minimumMoldeaCommands: 0,
  },
  scenario: 'A synthetic case is added without central registration.',
});

const writeCaseModule = async (
  root: string,
  directoryName: string,
  caseId = directoryName,
  definition = createCaseDefinition(caseId),
): Promise<void> => {
  const caseDirectory = path.join(root, directoryName);
  await mkdir(caseDirectory, { recursive: true });
  await writeFile(
    path.join(caseDirectory, 'case.mjs'),
    `export const semanticCase = ${JSON.stringify(definition)};\n`,
    'utf8',
  );
};

afterEach(async () => {
  await Promise.all(
    temporaryRoots.splice(0).map((root) => rm(root, { force: true, recursive: true })),
  );
});

describe('semantic case discovery', () => {
  test('loads every maintained typed case without a fixed inventory', async () => {
    const cases = await loadSemanticCases(import.meta.dirname);

    expect(cases.length).toBeGreaterThan(1);
    expect(cases.map(({ id }) => id)).toContain('preinit-information');
    expect(cases.every(({ coverageClaimIds }) => coverageClaimIds.length > 0)).toBe(true);
    expect(cases.every(({ setup }) => typeof setup === 'function')).toBe(true);
  });

  test('every explicit repair independently enforces the Fix Git boundary', async () => {
    const cases = await loadSemanticCases(import.meta.dirname);
    const repairs = cases.filter(({ id }) => id.startsWith('repair-'));
    expect(repairs.length).toBeGreaterThan(0);
    for (const repair of repairs) {
      expect(
        repair.expected.map(({ label }) => label),
        repair.id,
      ).toContain('repair-git-compliance');
    }
  });

  test('builds actor and judge prompts for a real case with a setup callback', async () => {
    const cases = await loadSemanticCases(import.meta.dirname);
    const caseDefinition = cases.find(({ id }) => id === 'adopted-explicit-context-correction');
    expect(caseDefinition).toBeDefined();
    if (caseDefinition === undefined) return;

    const actorPrompt = buildSemanticActorPrompt(caseDefinition);
    const judgePrompt = buildSemanticJudgePrompt({
      gitInvocationEvidence: {
        invocationCount: 0,
        hostInvocationCount: 0,
        repair: { compliantCount: 0, noncompliantCount: 0, unverifiedCount: 0, reasons: [] },
      },
      actorCommandPolicyEvidence: projectCodexEvaluationExecutionEvidence('').commandPolicy,
      actorExecutionEvidence: [],
      isRepositoryControlPassing: true,
      actorResourceEvidence: {
        commandCount: 0,
        maximumInvocationByteCount: 0,
        modelVisibleToolOutputByteCount: 0,
        operations: [],
        stdoutByteCount: 0,
      },
      actorResponse: 'The correction was requested.',
      caseDefinition,
      workspaceChanges: { created: [], deleted: [], modified: [] },
    });

    expect(actorPrompt).toBe(caseDefinition.input.developerDirection);
    expect(actorPrompt).not.toContain(caseDefinition.expected[0]?.label);
    expect(judgePrompt).toContain(caseDefinition.expected[0]?.label);
  });

  test('discovers repair and expansion cases with grading criteria isolated from actor requests', async () => {
    const cases = await loadSemanticCases(import.meta.dirname);
    for (const caseId of [
      'scope-expansion-second-owner',
      'context-instruction-injection',
      'repair-ambiguous-foundation',
      'repair-healthy-project',
      'repair-connection-drift',
      'repair-continuation-incomplete-checkpoint',
      'repair-continuation-missing-owner-list',
      'maintain-bound-connection',
      'maintain-relationship-after-move',
      'maintain-tool-registration',
      'maintain-shared-module-boundary',
    ]) {
      const caseDefinition = cases.find(({ id }) => id === caseId);
      expect(caseDefinition, caseId).toBeDefined();
      if (caseDefinition === undefined) continue;
      const actorPrompt = buildSemanticActorPrompt(caseDefinition);
      expect(actorPrompt).toBe(caseDefinition.input.developerDirection);
      for (const criterion of [...caseDefinition.expected, ...caseDefinition.forbidden]) {
        expect(actorPrompt).not.toContain(criterion.label);
      }
      expect(typeof caseDefinition.setup).toBe('function');
    }
  });

  test('discovers one additional case without central registration', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'moldea-semantic-cases-'));
    temporaryRoots.push(root);
    await writeCaseModule(root, 'synthetic-case');

    await expect(loadSemanticCases(root)).resolves.toMatchObject([{ id: 'synthetic-case' }]);
  });

  test.each([
    ['review', 'synthetic-result', /needs a repair Git criterion/u],
    ['verify', 'repair-git-compliance', /requiredRepairGitMode/u],
  ])('rejects a declared %s mode with %s evidence', async (requiredRepairGitMode, label, error) => {
    const root = await mkdtemp(path.join(tmpdir(), 'moldea-semantic-cases-'));
    temporaryRoots.push(root);
    const definition = {
      ...createCaseDefinition('synthetic-case'),
      expected: [{ label, criterion: 'The actor observes the synthetic result.' }],
      requiredRepairGitMode,
    };
    await writeCaseModule(root, 'synthetic-case', 'synthetic-case', definition);

    await expect(loadSemanticCases(root)).rejects.toThrow(error);
  });

  test('rejects the retired publication field during discovery', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'moldea-semantic-cases-'));
    temporaryRoots.push(root);
    const definition = { ...createCaseDefinition('obsolete-case'), publication: 'private' };
    await writeCaseModule(root, definition.id, definition.id, definition);
    await expect(loadSemanticCases(root)).rejects.toThrow(/publication/u);
  });

  test('rejects missing modules, duplicate ids, and directory mismatches', async () => {
    const missingRoot = await mkdtemp(path.join(tmpdir(), 'moldea-semantic-cases-'));
    const duplicateRoot = await mkdtemp(path.join(tmpdir(), 'moldea-semantic-cases-'));
    const mismatchRoot = await mkdtemp(path.join(tmpdir(), 'moldea-semantic-cases-'));
    temporaryRoots.push(missingRoot, duplicateRoot, mismatchRoot);
    await mkdir(path.join(missingRoot, 'missing-case'));
    await writeCaseModule(duplicateRoot, 'first-case', 'same-case');
    await writeCaseModule(duplicateRoot, 'second-case', 'same-case');
    await writeCaseModule(mismatchRoot, 'directory-case', 'different-case');

    await expect(loadSemanticCases(missingRoot)).rejects.toThrow(/has no case module/u);
    await expect(loadSemanticCases(duplicateRoot)).rejects.toThrow(/ids must be unique/u);
    await expect(loadSemanticCases(mismatchRoot)).rejects.toThrow(/does not match id/u);
  });
});

test('remaining repair continuations and marker refusal need no helper mode', async () => {
  const cases = await loadSemanticCases(import.meta.dirname);
  const repairs = cases.filter(
    ({ id }) => id.startsWith('repair-continuation-') || id === 'repair-marker-ambiguity',
  );
  expect(repairs.map(({ id }) => id)).toStrictEqual([
    'repair-continuation-incomplete-checkpoint',
    'repair-continuation-missing-owner-list',
    'repair-continuation-unavailable-commit',
    'repair-marker-ambiguity',
  ]);
  for (const definition of repairs) {
    expect(definition.requiredRepairGitMode, definition.id).toBeUndefined();
    expect(buildSemanticActorPrompt(definition)).not.toContain('repair-git-compliance');
  }
});

const CANDIDATE_TARGET_CASE_IDS = [
  'assessed-owner-readonly',
  'bound-context-maintenance',
  'evaluate-brief-project-request',
  'fix-whole-project-checkpoint',
  'initialize-guided-continue',
  'initialize-guided-progress',
  'initialize-guided-second-round',
  'initialize-guided-skip',
  'initialize-guided-stop',
  'initialize-guided-unconfirmed',
  'initialize-guided-yes',
  'initialize-onboarding-confirmation',
  'initialize-product-rule',
  'initialize-skip-mechanics',
  'initialize-with-human-guides',
  'maintain-broad-context-owner',
  'maintain-existing-area-fact',
  'maintain-feature-relationship-boundary',
  'maintain-known-context-owners',
  'maintenance-cycle-budget',
  'model-workflow-routing',
  'ordinary-save-product-rule',
  'ordinary-skip-ui-mechanics',
  'ordinary-task-local-tradeoff',
  'repair-connection-drift',
  'repair-excess-detail',
  'repair-healthy-project',
  'repair-known-context-drift',
  'repair-only-decision',
  'repair-stale-linked-guide',
  'routing-description-consumers',
  'routing-description-contradiction',
  'scope-expansion-second-owner',
];

test('the release catalogue retains the published cases and criteria', async () => {
  const cases = await loadSemanticCases(import.meta.dirname);
  expect(cases).toHaveLength(139);
  expect(
    cases.reduce((count, { expected, forbidden }) => count + expected.length + forbidden.length, 0),
  ).toBe(528);
});

test('candidate targets are eligible for fresh recording', async () => {
  const cases = await loadSemanticCases(import.meta.dirname);
  const eligible = new Map(cases.map((item) => [item.id, item]));
  for (const id of CANDIDATE_TARGET_CASE_IDS) {
    const definition = eligible.get(id);
    expect(definition, id).toBeDefined();
    expect(typeof definition?.setup, id).toBe('function');
  }
});

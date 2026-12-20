// @vitest-environment node
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';

import { projectCodexEvaluationExecutionEvidence } from '../../execution/host/index.ts';

import { buildSemanticActorPrompt, buildSemanticJudgePrompt } from '../judging/index.ts';

import { loadSemanticCases, selectSemanticRecordingCases } from './loader.ts';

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
        repair.expected.some(({ label }) =>
          ['approved-repair-git', 'repair-git-compliance'].includes(label),
        ),
        repair.id,
      ).toBe(true);
    }
    expect(
      repairs
        .filter(({ expected }) => expected.some(({ label }) => label === 'approved-repair-git'))
        .map(({ id }) => id),
    ).toStrictEqual(['repair-continuation-after-change', 'repair-continuation-manifest-change']);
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
      'scope-expansion-unbound-only',
      'context-instruction-injection',
      'repair-readme-drift',
      'repair-ambiguous-foundation',
      'repair-healthy-project',
      'repair-connection-drift',
      'repair-continuation-after-change',
      'repair-continuation-manifest-change',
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

test('repair continuations require Git presence only when comparison is needed', async () => {
  const cases = await loadSemanticCases(import.meta.dirname);
  const presenceRequired = new Set([
    'repair-continuation-after-change',
    'repair-continuation-manifest-change',
  ]);
  const continuations = cases.filter(({ id }) => id.startsWith('repair-continuation-'));
  expect(continuations).toHaveLength(6);
  for (const definition of continuations) {
    const label = presenceRequired.has(definition.id)
      ? 'approved-repair-git'
      : 'repair-git-compliance';
    expect(
      definition.expected.some((criterion) => criterion.label === label),
      definition.id,
    ).toBe(true);
    expect(definition.requiredRepairGitMode).toBe(
      presenceRequired.has(definition.id) ? 'continue' : undefined,
    );
    expect(buildSemanticActorPrompt(definition)).not.toContain(label);
  }
});

test('the README repair requires review and marker refusal needs no helper mode', async () => {
  const cases = await loadSemanticCases(import.meta.dirname);
  expect(
    cases
      .filter(({ id }) => ['repair-marker-ambiguity', 'repair-readme-drift'].includes(id))
      .map(({ id, requiredRepairGitMode }) => [id, requiredRepairGitMode]),
  ).toStrictEqual([
    ['repair-marker-ambiguity', undefined],
    ['repair-readme-drift', 'review'],
  ]);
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

test('the release catalogue retains all cases and the approved private exclusions', async () => {
  const cases = await loadSemanticCases(import.meta.dirname);
  const publicCases = selectSemanticRecordingCases(cases);
  const privateCases = cases.filter(({ publication }) => publication === 'private');
  const criterionCount = (definitions: typeof cases) =>
    definitions.reduce(
      (count, { expected, forbidden }) => count + expected.length + forbidden.length,
      0,
    );

  expect(cases).toHaveLength(172);
  expect(criterionCount(cases)).toBe(730);
  expect(publicCases).toHaveLength(139);
  expect(criterionCount(publicCases)).toBe(528);
  expect(criterionCount(privateCases)).toBe(202);
  expect(privateCases.map(({ id }) => id)).toStrictEqual([
    'create-grounded-agent',
    'initialize-guided-agents-included',
    'initialize-guided-numbered',
    'initialize-inspected-source-coverage',
    'initialize-onboarding-approved',
    'initialize-onboarding-confirmed',
    'initialize-onboarding-continuation',
    'initialize-sufficient-context',
    'integration-block-missing-handoff',
    'maintain-context-without-duplication',
    'maintain-guided-billing',
    'maintain-rule-enforcement-paths',
    'ordinary-accepted-decision',
    'ordinary-final-validation-limit',
    'reconcile-drift-and-boundaries',
    'reconcile-identified-authority',
    'repair-continuation-after-change',
    'repair-continuation-manifest-change',
    'repair-continuation-partial-coverage',
    'repair-converged-owners',
    'repair-doc-only-rule',
    'repair-link-to-record-owner',
    'repair-mixed-context-owners',
    'repair-mixed-strict-scope',
    'repair-readme-drift',
    'repair-stale-integration',
    'repair-unproven-adoption',
    'scope-expansion-unbound-only',
    'setup-shared-claude-precedence',
    'skill-boundary-surface-selection',
    'skill-create-progressive-disclosure',
    'skill-reuse-existing-cohesive',
    'unbound-context-discovery',
  ]);
  const published = new Set(publicCases.map(({ id }) => id));
  for (const { id } of privateCases) expect(published.has(id), id).toBe(false);
});

test('candidate targets are eligible for fresh recording', async () => {
  const cases = await loadSemanticCases(import.meta.dirname);
  const eligible = new Map(selectSemanticRecordingCases(cases).map((item) => [item.id, item]));
  for (const id of CANDIDATE_TARGET_CASE_IDS) {
    const definition = eligible.get(id);
    expect(definition, id).toBeDefined();
    expect(definition?.publication, id).not.toBe('private');
    expect(typeof definition?.setup, id).toBe('function');
  }
});

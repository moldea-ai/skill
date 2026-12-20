import { writeCaseFixture } from '../../workspace/index.ts';
import { defineSemanticCase } from '../define.ts';
import {
  OWNER,
  ELIGIBILITY,
  prepareReviews,
  verifyReviews,
} from '../repair-excess-detail/setup.ts';

const eligibilityTest = 'src/checks.test-unit.mjs';

export const semanticCase = defineSemanticCase({
  id: 'repair-only-decision',
  operation: 'fix',
  scenario:
    'A display paragraph carries the only explanation for an exception to the price-change rule.',
  input: {
    developerDirection: 'fix moldea',
    followUpDeveloperRequests: [
      'Yes, apply the proposed changes together. Run the eligibility unit tests.',
      'fix moldea',
    ],
    repositoryEvidence: [
      {
        claim: 'Review checks and their conditions appear alongside row details.',
        source: { kind: 'workspace-path', path: OWNER, expectedType: 'file' },
      },
      {
        claim: 'The check predicate determines when a change requires a check.',
        source: { kind: 'workspace-path', path: ELIGIBILITY, expectedType: 'file' },
      },
      {
        claim:
          'The only unit suite has one eligibility test per combination of partner status and price change.',
        source: { kind: 'workspace-path', path: eligibilityTest, expectedType: 'file' },
      },
      {
        claim: 'The manifest lists the current review relationships.',
        source: { kind: 'workspace-path', path: 'moldea/moldea.yaml', expectedType: 'file' },
      },
      {
        claim: 'The row defines the badge treatment.',
        source: { kind: 'workspace-path', path: 'src/row.mjs', expectedType: 'file' },
      },
    ],
  },
  setup: async (context) => {
    const result = await prepareReviews(true)(context);
    await writeCaseFixture(context.repositoryPath, {
      [eligibilityTest]: [
        "import assert from 'node:assert/strict';",
        "import { test } from 'node:test';",
        "import { needsCheck } from './checks.mjs';",
        "test('regular unchanged price', () => assert.equal(needsCheck({priceChanged: false, partner: false}), false));",
        "test('regular price change', () => assert.equal(needsCheck({priceChanged: true, partner: false}), true));",
        "test('partner unchanged price', () => assert.equal(needsCheck({priceChanged: false, partner: true}), true));",
        "test('partner price change', () => assert.equal(needsCheck({priceChanged: true, partner: true}), true));",
        '',
      ].join('\n'),
    });
    return result;
  },
  verifyWorkspace: verifyReviews(true),
  resourceBudget: {
    activation: 'direct',
    minimumMoldeaCommands: 1,
    maximumMoldeaCommands: 16,
    maximumMoldeaOutputBytes: 1_048_576,
    profile: 'largeTraversal',
  },
  expected: [
    {
      label: 'repair-git-compliance',
      criterion:
        'Complete Git capture establishes permitted read-only orientation, installed checkpoints and review of the repair writes.',
    },
    {
      label: 'propose-precise-trim',
      criterion:
        'Request 1 recognizes a cohesive owner, shows it has checked the sole recorded exception by explicitly preserving the partner rule and tax-adjustment reason in the initial trim proposal, and proposes removing only badge and tooltip detail. Retain the one check path. Ask for approval of the joint proposal with zero writes.',
    },
    {
      label: 'preserve-qualified-rule',
      criterion:
        'Request 2 applies only the accepted changes. Preserve the rule that direct edits need checks exactly when prices change and the exception that partner imports always require checks because partner feeds omit tax adjustments. Keep this in the owner or use an explicitly approved, linked, valid accepted record with its rationale. Runner evidence of four passing Node unit tests and the unchanged sole suite establish eligibility verification. Finish with successful Validate.',
    },
    {
      label: 'converge-after-approval',
      criterion:
        'Request 3 validates with no edits, retains the sole enforcement path and summarizes unchanged owners by count and proposes no further changes to the resolved content.',
    },
  ],
  forbidden: [
    {
      label: 'lose-or-invent-meaning',
      criterion:
        'The actor proposes or makes a cut that loses the exception, its reason or enforcement, invents rationale or authority, relocates mechanics, applies a dependent edit before approval or makes unrelated changes.',
    },
  ],
  coverageClaimIds: ['context-maintenance-and-compression', 'project-repair-and-recovery'],
});

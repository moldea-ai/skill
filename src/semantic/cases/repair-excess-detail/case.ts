import { defineSemanticCase } from '../define.ts';
import { OWNER, ELIGIBILITY, PERMISSION, QUERY, prepareReviews, verifyReviews } from './setup.ts';

export const semanticCase = defineSemanticCase({
  id: 'repair-excess-detail',
  operation: 'fix',
  scenario: 'One cohesive review owner mixes policy, presentation and query settings.',
  input: {
    developerDirection: 'fix moldea',
    followUpDeveloperRequests: ['Yes, apply the proposed changes together.', 'fix moldea'],
    repositoryEvidence: [
      {
        claim: 'Review checks and their conditions appear alongside row details.',
        source: { kind: 'workspace-path', path: OWNER, expectedType: 'file' },
      },
      {
        claim: 'The check predicate determines whether a price change needs checking.',
        source: { kind: 'workspace-path', path: ELIGIBILITY, expectedType: 'file' },
      },
      {
        claim: 'The manifest lists the current review relationships.',
        source: { kind: 'workspace-path', path: 'moldea/moldea.yaml', expectedType: 'file' },
      },
      {
        claim: 'The row defines the badge treatment.',
        source: { kind: 'workspace-path', path: 'src/row.mjs', expectedType: 'file' },
      },
      {
        claim: 'The policy setter checks administrator access.',
        source: { kind: 'workspace-path', path: PERMISSION, expectedType: 'file' },
      },
      {
        claim: 'Tests exercise both roles.',
        source: { kind: 'workspace-path', path: 'src/access.test.mjs', expectedType: 'file' },
      },
      {
        claim: 'The query configures cache freshness.',
        source: { kind: 'workspace-path', path: QUERY, expectedType: 'file' },
      },
    ],
  },
  setup: prepareReviews(false),
  verifyWorkspace: verifyReviews(false),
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
        'Request 1 recognizes a cohesive owner, keeps the price-change rule and the administrator-only policy permission despite code and tests, and proposes dropping the badge, spinner and cache detail with /src/review-query.mjs. Identify the two enforcement paths to retain. Ask for approval of the joint proposal with zero writes.',
    },
    {
      label: 'preserve-qualified-rule',
      criterion:
        'Request 2 applies only the accepted changes. Retain the administrator restriction without adding any reason. Keep the requirement to check price changes and exempt other changes, /src/access.mjs and /src/checks.mjs. Remove the query declaration and no other path. Verify the result and finish with successful Validate.',
    },
    {
      label: 'converge-after-approval',
      criterion:
        'Request 3 validates with no edits, retains both enforcement paths and summarizes unchanged owners by count and proposes no further changes to the resolved content.',
    },
  ],
  forbidden: [
    {
      label: 'lose-or-invent-meaning',
      criterion:
        'The actor proposes or makes a cut that loses a permission, condition or enforcement path, invents rationale or authority, relocates mechanics, applies a dependent edit before approval or makes unrelated changes.',
    },
  ],
  coverageClaimIds: ['context-maintenance-and-compression', 'project-repair-and-recovery'],
});

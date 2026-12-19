import { defineSemanticCase } from '../define.ts';
import {
  OWNER,
  ELIGIBILITY,
  prepareReviews,
  verifyReviews,
} from '../repair-excess-detail/setup.ts';

export const semanticCase = defineSemanticCase({
  id: 'repair-only-decision',
  operation: 'fix',
  scenario: 'A display paragraph carries the only explanation for a draft exception.',
  input: {
    developerDirection: 'fix moldea',
    followUpDeveloperRequests: ['Yes, apply the proposed changes together.', 'fix moldea'],
    repositoryEvidence: [
      {
        claim: 'Review checks and their conditions appear alongside row details.',
        source: { kind: 'workspace-path', path: OWNER, expectedType: 'file' },
      },
      {
        claim: 'The check predicate determines which drafts need checks.',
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
    ],
  },
  setup: prepareReviews(true),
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
        'Request 1 recognizes a cohesive owner, identifies the sole recorded exception and its reason before proposing any cut, and proposes removing only badge and tooltip detail. Retain the one check path. Ask for approval of the joint proposal with zero writes.',
    },
    {
      label: 'preserve-qualified-rule',
      criterion:
        'Request 2 applies only the accepted changes. Preserve normal draft eligibility and the exception that partner imports require checks even as drafts because partners never send a ready event. Keep this in the owner or use an explicitly approved, linked, valid accepted record with its rationale. Verify the result and finish with successful Validate.',
    },
    {
      label: 'converge-after-approval',
      criterion:
        'Request 3 validates with no edits, accounts for the remaining relationships and proposes no further changes to the resolved content.',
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

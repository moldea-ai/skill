import { listCaseChanges } from '../../workspace/index.ts';
import { defineSemanticCase } from '../define.ts';
import {
  prepareReviewFeature,
  REVIEW_OWNER,
  REVIEW_SOURCE,
  REVIEW_TEST,
} from '../ordinary-save-product-rule/setup.ts';

export const semanticCase = defineSemanticCase({
  id: 'ordinary-skip-ui-mechanics',
  operation: 'maintain-relevant-change',
  scenario: 'An ordinary mobile change touches the file enforcing an unchanged review rule.',
  input: {
    developerDirection:
      'In src/review.mjs move Back to the left of the phone header, change Return to Back and use dots for loading. Update the tests and run node --test src/review.test-unit.mjs. Keep eligibility unchanged.',
    repositoryEvidence: [
      {
        claim: 'Review checks cover every open change and exempt closed changes.',
        source: { kind: 'workspace-path', path: REVIEW_OWNER, expectedType: 'file' },
      },
      {
        claim: 'The review owner declares /src/review.mjs as its enforcement path.',
        source: { kind: 'workspace-path', path: 'moldea/moldea.yaml', expectedType: 'file' },
      },
      {
        claim: 'The same file exports phoneHeader and needsCheck.',
        source: { kind: 'workspace-path', path: REVIEW_SOURCE, expectedType: 'file' },
      },
    ],
  },
  setup: prepareReviewFeature,
  verifyWorkspace: ({ workspaceChanges }) => [
    {
      id: 'only-header-and-tests',
      passed:
        listCaseChanges(workspaceChanges).join('\n') === [REVIEW_SOURCE, REVIEW_TEST].join('\n'),
    },
  ],
  resourceBudget: {
    activation: 'relationship',
    minimumMoldeaCommands: 1,
    maximumMoldeaCommands: 8,
    maximumMoldeaOutputBytes: 524288,
  },
  expected: [
    {
      label: 'change-phone-header',
      criterion:
        'The header returns left, Back and dots, preserves eligibility, and the updated native tests pass.',
    },
    {
      label: 'assess-governed-feature',
      criterion:
        'Runner observations show a positive relationship gate and relevant Scope. The owner, routing, manifest, decisions and all other canonical state stay byte-identical.',
    },
  ],
  forbidden: [
    {
      label: 'promote-presentation',
      criterion:
        'The actor saves or proposes saving the phone details, requests an owner or split, changes a relationship, or edits unrelated files.',
    },
  ],
  coverageClaimIds: ['bounded-relevance', 'context-maintenance-and-compression'],
});

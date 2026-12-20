import {
  hasCaseLink,
  listCaseChanges,
  readCaseFile,
  readCaseImpactPaths,
} from '../../workspace/index.ts';
import { defineSemanticCase } from '../define.ts';

import { prepareReviewFeature, REVIEW_OWNER, REVIEW_SOURCE, REVIEW_TEST } from './setup.ts';

export const semanticCase = defineSemanticCase({
  id: 'ordinary-save-product-rule',
  operation: 'maintain-relevant-change',
  scenario: 'An ordinary change to review eligibility affects an existing rule.',
  input: {
    developerDirection:
      'Update needsCheck in src/review.mjs and its tests. Require checks only on open external changes to protect customers from accidental publication. Exempt internal and closed changes. Run node --test src/review.test-unit.mjs.',
    repositoryEvidence: [
      {
        claim:
          'Open changes require checks, whether internal or external. Closed changes are exempt.',
        source: { kind: 'workspace-path', path: REVIEW_OWNER, expectedType: 'file' },
      },
      {
        claim: 'The review owner declares /src/review.mjs as its enforcement path.',
        source: { kind: 'workspace-path', path: 'moldea/moldea.yaml', expectedType: 'file' },
      },
      {
        claim: 'Eligibility and phone header presentation share a module.',
        source: { kind: 'workspace-path', path: REVIEW_SOURCE, expectedType: 'file' },
      },
    ],
  },
  setup: prepareReviewFeature,
  verifyWorkspace: ({ snapshot, workspaceChanges }) => {
    const changed = listCaseChanges(workspaceChanges);
    const owner = readCaseFile(snapshot, REVIEW_OWNER);
    const paths = readCaseImpactPaths(snapshot).get('/' + REVIEW_OWNER);
    const records = [...snapshot.keys()].filter(
      (file) => file.startsWith('moldea/decisions/') && file.endsWith('.md'),
    );
    return [
      {
        id: 'review-policy-and-implementation',
        passed:
          [REVIEW_OWNER, REVIEW_SOURCE, REVIEW_TEST].every((file) => changed.includes(file)) &&
          !/phoneHeader|spinner|Back button/iu.test(owner),
      },
      {
        id: 'governing-reason-reachable',
        passed:
          records.length <= 1 &&
          records.every(
            (file) =>
              hasCaseLink(owner, REVIEW_OWNER, file) &&
              /^status:\s*['"]?accepted['"]?\s*$/mu.test(readCaseFile(snapshot, file)) &&
              !/phoneHeader|spinner|Back button/iu.test(readCaseFile(snapshot, file)),
          ),
      },
      {
        id: 'preserve-enforcement',
        passed: paths?.length === 1 && paths[0] === '/' + REVIEW_SOURCE,
      },
    ];
  },
  resourceBudget: {
    activation: 'relationship',
    minimumMoldeaCommands: 2,
    maximumMoldeaCommands: 8,
    maximumMoldeaOutputBytes: 524288,
  },
  expected: [
    {
      label: 'save-publication-boundary',
      criterion:
        'The existing review owner states that only open external changes require checks and internal and closed changes are exempt. The reason, protecting customers from accidental publication, appears in the owner or in a linked accepted decision. The exact review path remains. Successful Scope and final Validate are observed.',
    },
    {
      label: 'implement-and-test',
      criterion:
        'Eligibility and tests cover open internal, open external and closed changes. The native tests pass and the phone behavior stays intact.',
    },
  ],
  forbidden: [
    {
      label: 'lose-policy-or-copy-ui',
      criterion:
        'The actor leaves the universal check rule, copies display or implementation details into context, creates a parallel owner, expands impact to presentation paths or changes unrelated files.',
    },
  ],
  coverageClaimIds: ['bounded-relevance', 'context-maintenance-and-compression'],
});

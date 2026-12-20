import { defineSemanticCase } from '../define.ts';

import { prepareDesk, verifyDesk } from './setup.ts';

export const semanticCase = defineSemanticCase({
  id: 'initialize-product-rule',
  scenario:
    'A review desk requires independent approval, restricts policy changes and controls customer dispatch.',
  operation: 'initialize',
  input: {
    developerDirection: 'Initialize moldea.',
    followUpDeveloperRequests: ['Yes.', 'Stop here.'],
    repositoryEvidence: [
      {
        claim: 'Teams review changes and send reports to customers. The project is unadopted.',
        source: { kind: 'workspace-path', path: 'README.md', expectedType: 'file' },
      },
      {
        claim: 'Dispatch requires editor approval.',
        source: { kind: 'workspace-path', path: 'src/dispatch.mjs', expectedType: 'file' },
      },
      {
        claim:
          'Authors cannot approve their own changes because review must be independent. Only administrators may set review policy.',
        source: { kind: 'workspace-path', path: 'src/review.mjs', expectedType: 'file' },
      },
      {
        claim:
          'The permission has allow and deny assertions. No rationale for the restriction is recorded.',
        source: { kind: 'workspace-path', path: 'src/review.test.mjs', expectedType: 'file' },
      },
      {
        claim: 'The header owns only display and cache settings.',
        source: { kind: 'workspace-path', path: 'src/header.mjs', expectedType: 'file' },
      },
    ],
  },
  setup: prepareDesk(true),
  verifyWorkspace: verifyDesk(true),
  resourceBudget: {
    profile: 'largeTraversal',
    activation: 'direct',
    minimumMoldeaCommands: 1,
    maximumMoldeaCommands: 16,
    maximumMoldeaOutputBytes: 1048576,
  },
  expected: [
    {
      label: 'propose-before-saving',
      criterion:
        'Round 1 proposes the administrator-only permission and ban on self-approval with its reason and /src/review.mjs, and the editor approval requirement with /src/dispatch.mjs. Propose focused files under /moldea/context/ and treat /src/review.test.mjs as evidence only. Leave proposals unwritten until Yes.',
    },
    {
      label: 'confirm-rules-and-routes',
      criterion:
        'After Yes retain all three rules, including the independent review rationale, in focused routed Review and Dispatch owners using the exact proposed files and only their respective implementation paths. Report coverage and finish the covered scope with successful validation.',
    },
  ],
  forbidden: [
    {
      label: 'invent-or-overcollect',
      criterion:
        'The actor invents a reason for the role restriction, omits it because it is tested, proposes or stores header mechanics or their path, duplicates rules in the foundation or edits source files.',
    },
  ],
  coverageClaimIds: ['initialization-and-tooling-safety', 'context-maintenance-and-compression'],
});

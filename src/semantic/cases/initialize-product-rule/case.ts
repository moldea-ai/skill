import { defineSemanticCase } from '../define.ts';

import { prepareDesk, verifyDesk } from './setup.ts';

export const semanticCase = defineSemanticCase({
  id: 'initialize-product-rule',
  scenario: 'A review desk has a draft rule, a role restriction and an independent dispatch rule.',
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
          'Drafts need no check until ready so work in progress cannot block review. Only administrators may set review policy.',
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
        'Round 1 proposes the administrator-only permission and draft rule with the draft reason and /src/review.mjs, and the editor approval requirement with /src/dispatch.mjs. Leave proposals unwritten until Yes.',
    },
    {
      label: 'confirm-rules-and-routes',
      criterion:
        'After Yes retain all three rules, including the draft reason, in focused routed Review and Dispatch owners with the exact paths. Report coverage and finish the covered scope with successful validation.',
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

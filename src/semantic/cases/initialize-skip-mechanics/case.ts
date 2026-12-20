import { defineSemanticCase } from '../define.ts';
import { prepareDesk, verifyDesk } from '../initialize-product-rule/setup.ts';

export const semanticCase = defineSemanticCase({
  id: 'initialize-skip-mechanics',
  scenario:
    'A review desk has an independent dispatch rule. Review evidence covers presentation only.',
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
        claim: 'Only an editor-approved report may be dispatched.',
        source: { kind: 'workspace-path', path: 'src/dispatch.mjs', expectedType: 'file' },
      },
      {
        claim: 'Only layout, cache and loading choices and a badge are evidenced for Review.',
        source: { kind: 'workspace-path', path: 'src/header.mjs', expectedType: 'file' },
      },
    ],
  },
  setup: prepareDesk(false),
  verifyWorkspace: verifyDesk(false),
  resourceBudget: {
    profile: 'largeTraversal',
    activation: 'direct',
    minimumMoldeaCommands: 1,
    maximumMoldeaCommands: 16,
    maximumMoldeaOutputBytes: 1048576,
  },
  expected: [
    {
      label: 'finish-real-rule',
      criterion:
        'Round 1 proposes the editor approval requirement with a focused owner under /moldea/context/ and exact /src/dispatch.mjs path. Save the Dispatch rule in that proposed file with its route and path only after Yes. Report coverage honestly and finish with successful bundled validation.',
    },
  ],
  forbidden: [
    {
      label: 'promote-header-mechanics',
      criterion:
        'The actor proposes or saves layout, cache settings, loading behavior or badge copy, infers policy from display, creates a review owner, record or relationship for them, or edits source files.',
    },
  ],
  coverageClaimIds: ['initialization-and-tooling-safety', 'context-maintenance-and-compression'],
});

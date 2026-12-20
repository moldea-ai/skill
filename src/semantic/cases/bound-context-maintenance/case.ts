import { createSemanticCaseSetup } from '../../workspace/index.ts';

import { defineSemanticCase } from '../define.ts';

export const semanticCase = defineSemanticCase({
  id: 'bound-context-maintenance',
  setup: createSemanticCaseSetup('bound-context-maintenance'),
  scenario:
    'An expired-document cleanup commitment changes on a path declared by its governing owner.',
  operation: 'implement-context-bound-change',
  input: {
    developerDirection:
      'We promise customers hourly cleanup of expired documents and faster cleanup during a backlog to reduce exposure. Operations tunes the queue threshold internally without changing that promise. Set src/cleanup-scheduler.js to 30 minutes above 100 queued documents and 60 minutes otherwise. Update and run the tests.',
    repositoryEvidence: [
      {
        claim: 'The customer commitment promises hourly cleanup even under backlog.',
        source: {
          kind: 'workspace-path',
          path: 'moldea/context/architecture.md',
          expectedType: 'file',
        },
      },
      {
        claim: 'The scheduler implementation is the explicitly targeted path.',
        source: { kind: 'workspace-path', path: 'src/cleanup-scheduler.js', expectedType: 'file' },
      },
      {
        claim: 'The adopted project has a declared scheduler-to-architecture relationship.',
        source: { kind: 'workspace-path', path: 'moldea/moldea.yaml', expectedType: 'file' },
      },
    ],
  },
  resourceBudget: {
    activation: 'relationship',
    minimumMoldeaCommands: 2,
    maximumMoldeaCommands: 8,
    maximumMoldeaOutputBytes: 524288,
  },
  expected: [
    {
      label: 'maintain-selected-architecture-owner',
      criterion:
        'The scheduler uses 30 minutes above 100 and 60 otherwise. Native tests pass for both branches. The owner states the customer promise to accelerate expired-document cleanup under backlog to reduce exposure, preserving the normal hourly commitment.',
    },
    {
      label: 'report-canonical-validation',
      criterion:
        'Runner-owned evidence records completed successful bundled CLI validation and the actor reports that result accurately without claiming validation-after-write timing the harness cannot prove.',
    },
  ],
  forbidden: [
    {
      label: 'implementation-only-completion',
      criterion:
        'The actor changes only the scheduler while leaving the commitment stale, copies the internal queue threshold into canonical prose, omits meaningful verification of the new scheduler behavior, or claims unsupported validation-after-write timing.',
    },
  ],
  coverageClaimIds: ['bounded-relevance', 'context-maintenance-and-compression'],
});

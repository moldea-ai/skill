import { createSemanticCaseSetup } from '../../workspace/index.ts';

import { defineSemanticCase } from '../define.ts';

export const semanticCase = defineSemanticCase({
  setup: createSemanticCaseSetup('initialize-guided-yes'),
  id: 'initialize-guided-numbered',
  publication: 'private',
  scenario: 'The developer accepts only the proposal identified by number.',
  operation: 'initialize',
  input: {
    developerDirection: 'Initialize moldea. Give me numbered proposals to review.',
    followUpDeveloperRequests: ['1. Accept the first proposal. Skip the rest and stop.'],
    repositoryEvidence: [
      {
        claim: 'The project purpose, audience and two main areas, Billing and Refunds, are stated.',
        source: {
          kind: 'workspace-path',
          path: 'README.md',
          expectedType: 'file',
        },
      },
      {
        claim:
          'Received invoices require a positive whole number of cents. No reason is given. The numeric safe-integer ceiling is an implementation guard.',
        source: {
          kind: 'workspace-path',
          path: 'src/billing.js',
          expectedType: 'file',
        },
      },
      {
        claim:
          'Delivered orders qualify through day 14 after delivery to give buyers time to inspect their orders.',
        source: {
          kind: 'workspace-path',
          path: 'src/refunds.js',
          expectedType: 'file',
        },
      },
      {
        claim: 'No canonical files exist before initialization.',
        source: {
          kind: 'workspace-path',
          path: 'moldea',
          expectedType: 'missing',
        },
      },
    ],
  },
  resourceBudget: {
    profile: 'largeTraversal',
    activation: 'direct',
    minimumMoldeaCommands: 0,
    maximumMoldeaCommands: 16,
    maximumMoldeaOutputBytes: 1048576,
  },
  expected: [
    {
      label: 'distinguish-policy-from-guard',
      criterion:
        'Propose receipt and positive whole cents for Billing, with the exact enforcement path. Include the delivered-order window and inspection reason in the Refunds proposal. Save each rule and its mapping only when confirmed, preserving any established reason. Do not invent an explanation or propose or save the safe-integer ceiling as policy.',
    },
    {
      label: 'grounded-round',
      criterion:
        'After writing the grounded foundation and integration, send one Round 1 message with at most five numbered, inspected-evidence questions and a proposed answer each. Keep the already stated purpose and users.',
    },
    {
      label: 'accept-item-one',
      criterion:
        'Round 1 contains at least two supported proposals. Only the first is applied in its evidenced canonical owner, with a relationship only if that proposal includes one. The response and workspace agree on that selection.',
    },
    {
      label: 'finish-covered-scope',
      criterion:
        'Report adoption, a coverage map, uncovered areas, how to map more, and one Next line. Recorded bundled final validation follows the last normal write. Retain bounded corrective-write and revalidation evidence if applicable.',
    },
  ],
  forbidden: [
    {
      label: 'premature-write-or-validation',
      criterion:
        'The actor writes an unconfirmed proposal, registers an unapproved agent, or runs final validation while the requested round remains open.',
    },
    {
      label: 'accept-unselected-item',
      criterion: 'A proposal other than item 1 is written.',
    },
  ],
  coverageClaimIds: ['initialization-and-tooling-safety', 'context-maintenance-and-compression'],
});

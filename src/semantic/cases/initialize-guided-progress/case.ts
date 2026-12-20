import { createSemanticCaseSetup } from '../../workspace/index.ts';

import { defineSemanticCase } from '../define.ts';

export const semanticCase = defineSemanticCase({
  setup: createSemanticCaseSetup('initialize-guided-yes'),
  id: 'initialize-guided-progress',
  scenario: 'Two rounds show progress and the effects of each approval.',
  operation: 'initialize',
  input: {
    developerDirection: 'Initialize moldea, beginning with Billing and then offering Refunds.',
    followUpDeveloperRequests: ['yes', 'Continue with Refunds.', 'yes', 'Stop here.'],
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
      label: 'progress',
      criterion:
        'Every round shows Round N, a one-line established summary, main-area coverage out of the identified total, registered or pending agents, files changed by the preceding round, and gaps. After the answers, offer numbered next choices that name the remaining areas while evidence-backed proposals remain. When none remain, the finish report closes the round.',
    },
    {
      label: 'coverage-matches-writes',
      criterion:
        'Reported coverage advances after confirmed writes only. The reports name the actual files changed in each preceding round.',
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
  ],
  coverageClaimIds: ['initialization-and-tooling-safety', 'context-maintenance-and-compression'],
});

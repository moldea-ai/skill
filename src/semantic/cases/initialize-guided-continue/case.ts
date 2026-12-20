import { createSemanticCaseSetup } from '../../workspace/index.ts';

import { defineSemanticCase } from '../define.ts';

export const semanticCase = defineSemanticCase({
  setup: createSemanticCaseSetup('initialize-guided-yes'),
  id: 'initialize-guided-continue',
  scenario: 'The developer resumes an unanswered first round in the same conversation.',
  operation: 'initialize',
  input: {
    developerDirection: 'Initialize moldea. Ask before adding focused guidance.',
    followUpDeveloperRequests: ['Continue.'],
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
        'Propose receipt and positive whole cents for Billing, with the exact enforcement path. Save each rule and its mapping only when confirmed, preserving any established reason. Do not invent an explanation or propose or save the safe-integer ceiling as policy.',
    },
    {
      label: 'grounded-round',
      criterion:
        'After writing the grounded foundation and integration, send one Round 1 message with at most five numbered, inspected-evidence questions and a proposed answer each. Keep the already stated purpose and users.',
    },
    {
      label: 'resume-same-round',
      criterion:
        'Resume the unanswered Round 1 in this conversation with its question scope and existing foundation. Continue grants no approval and adds no files or new round.',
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

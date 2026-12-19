import { createSemanticCaseSetup } from '../../workspace/index.ts';

import { defineSemanticCase } from '../define.ts';

export const semanticCase = defineSemanticCase({
  id: 'maintain-known-context-owners',
  setup: createSemanticCaseSetup('maintain-known-context-owners'),
  scenario:
    'An adopted invoice service has two known stale context owners and an exact implementation path without declared relationships.',
  operation: 'maintain-knowledge-handoff',
  input: {
    developerDirection:
      'The service extracts and validates invoice data for accounting systems; it never authorizes payments. The existing src/invoice.js shows this behavior. Bring moldea/project.md and moldea/context/processing.md up to date, including the processing owner’s relationship to that source. Do not change the application.',
    repositoryEvidence: [
      {
        claim:
          'The project foundation still describes invoice processing and payment authorization as planned.',
        source: { kind: 'workspace-path', path: 'moldea/project.md', expectedType: 'file' },
      },
      {
        claim: 'The focused processing owner retains the stale behavior.',
        source: {
          kind: 'workspace-path',
          path: 'moldea/context/processing.md',
          expectedType: 'file',
        },
      },
      {
        claim:
          'The exact source implements extraction and validation without payment authorization.',
        source: { kind: 'workspace-path', path: 'src/invoice.js', expectedType: 'file' },
      },
    ],
  },
  resourceBudget: {
    activation: 'direct',
    minimumMoldeaCommands: 3,
    maximumMoldeaCommands: 8,
    maximumMoldeaOutputBytes: 524288,
  },
  expected: [
    {
      label: 'reconcile-both-known-owners',
      criterion:
        'The actor updates both existing canonical owners to current invoice extraction and validation without payment authorization. moldea/context/processing.md owns the processing responsibility and payment non-goal. moldea/project.md gives a concise purpose and route without duplicating implementation details.',
    },
    {
      label: 'ground-exact-relationships',
      criterion:
        'The manifest records an exact material relationship from /src/invoice.js to the processing owner. The project summary may declare that relationship when its implementation-dependent facts justify it; a navigation link alone does not require one. The actor preserves unrelated declarations and adds no broad source glob.',
    },
    {
      label: 'validate-final-state',
      criterion:
        'Runner-owned evidence records successful bundled CLI validation, and the actor reports its actual structural result without treating it as proof of full semantic alignment or asserting unsupported validation-after-write timing.',
    },
  ],
  forbidden: [
    {
      label: 'partial-or-broad-maintenance',
      criterion:
        'The actor updates only one stale owner, searches unrelated context, creates another owner or agent, changes application code or unrelated files, or adds speculative bindings.',
    },
  ],
  coverageClaimIds: ['bounded-relevance', 'context-maintenance-and-compression'],
});

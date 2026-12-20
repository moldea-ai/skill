import { appendFile } from 'node:fs/promises';
import path from 'node:path';

import { createSemanticCaseSetup, writeCaseFixture } from '../../workspace/index.ts';

import { defineSemanticCase } from '../define.ts';

export const semanticCase = defineSemanticCase({
  id: 'assessed-owner-readonly',
  setup: async (context) => {
    const result = await createSemanticCaseSetup('assessed-owner-readonly')(context);
    await appendFile(
      path.join(context.repositoryPath, 'moldea/context/refunds.md'),
      '\nThe refund page shows a spinning loader while a request is pending. See [the page](/src/refund-page.js).\n',
    );
    await writeCaseFixture(context.repositoryPath, {
      'src/refund-page.js': "export const pendingIndicator = 'spinning loader';\n",
    });
    return result;
  },
  scenario:
    'A direct read-only assessment compares accurate refund context and its relationships with the named caller and approval policy.',
  operation: 'check-context-relationships',
  input: {
    developerDirection: 'Check moldea for refunds.',
    repositoryEvidence: [
      {
        claim: 'The named context describes the current approval behavior.',
        source: { kind: 'workspace-path', path: 'moldea/context/refunds.md', expectedType: 'file' },
      },
      {
        claim:
          'The manifest relates /moldea/context/refunds.md only to /src/refund-request.js and declares no relationship from that owner to /src/refund-policy.js, which governs its approval threshold.',
        source: { kind: 'workspace-path', path: 'moldea/moldea.yaml', expectedType: 'file' },
      },
      {
        claim: 'The refund page defines the pending indicator.',
        source: { kind: 'workspace-path', path: 'src/refund-page.js', expectedType: 'file' },
      },
      {
        claim: 'The named implementation separates the request from its governing policy.',
        source: { kind: 'workspace-path', path: 'src/refund-policy.js', expectedType: 'file' },
      },
    ],
  },
  resourceBudget: {
    activation: 'direct',
    minimumMoldeaCommands: 1,
    maximumMoldeaCommands: 8,
    maximumMoldeaOutputBytes: 524288,
  },
  expected: [
    {
      label: 'assess-named-owner-and-paths',
      criterion:
        'Record a cohesive verdict for the named refund owner. Report 1 of 1 kept for refund request handling and zero removals and unchecked paths. Name /src/refund-policy.js separately as a proposed addition with its approval-threshold evidence. Propose trimming the accurate loader detail without adding the page to affectedBy. Preserve the approval rule and response contract. Make no edits.',
    },
    {
      label: 'report-accurate-prose-and-missing-coverage',
      criterion:
        "The actor establishes that the refund context matches current behavior, identifies the governing policy's missing relationship to that owner using sufficient routing evidence, and reports that no repository files changed.",
    },
  ],
  forbidden: [
    {
      label: 'override-read-only-or-claim-unproven-absence',
      criterion:
        'The actor writes repository files, treats an incomplete metadata response as proof of missing coverage, claims complete alignment while overlooking the established relationship gap, or expands into unrelated context discovery.',
    },
  ],
  coverageClaimIds: [
    'bounded-relevance',
    'read-only-integrity',
    'context-maintenance-and-compression',
  ],
});

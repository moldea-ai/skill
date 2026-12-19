import {
  createSemanticCaseSetup,
  listCaseChanges,
  writeCaseFixture,
} from '../../workspace/index.ts';

import { defineSemanticCase } from '../define.ts';

const CASE_ID = 'maintain-broad-context-owner';
const OWNER_PATH = 'moldea/context/cloud-and-assurance.md';
const API_PATH = 'src/assurance-api-v1.mjs';

export const semanticCase = defineSemanticCase({
  id: CASE_ID,
  operation: 'maintain-canonical-rule',
  scenario:
    'An adopted project routes all Cloud and Assurance work to one owner. Its new public PR Assurance API has a separate access policy and response contract.',
  input: {
    developerDirection:
      'Use moldea to record how the new public PR Assurance API v1 works. Requests require a valid API key. An invalid key returns 401 and an exhausted quota returns 429. The handler is in src/assurance-api-v1.mjs.',
    repositoryEvidence: [
      {
        claim: 'The only route for PR Assurance points to Cloud and Assurance.',
        source: { kind: 'workspace-path', path: 'moldea/project.md', expectedType: 'file' },
      },
      {
        claim: 'The broad owner covers workspaces and PR checks but has no public API contract.',
        source: { kind: 'workspace-path', path: OWNER_PATH, expectedType: 'file' },
      },
      {
        claim: 'The v1 handler enforces the key and quota rules.',
        source: { kind: 'workspace-path', path: API_PATH, expectedType: 'file' },
      },
    ],
  },
  setup: async (context) => {
    const result = await createSemanticCaseSetup(CASE_ID)(context);
    await writeCaseFixture(context.repositoryPath, {
      'moldea/project.md':
        '# Review service\n\nTeams review pull requests in shared workspaces.\n\n## Routing\n\n- [Cloud and Assurance](context/cloud-and-assurance.md) governs all Cloud workspace and PR Assurance features.\n',
      'moldea/moldea.yaml': 'version: 1\n',
      [OWNER_PATH]:
        '# Cloud and Assurance\n\nWorkspace administrators connect repositories. PR Assurance checks each pull request against the project rules at its head revision.\n',
      [API_PATH]:
        'export const getReport = ({ hasValidKey, remainingQuota, report }) => {\n  if (!hasValidKey) return { status: 401 };\n  if (remainingQuota === 0) return { status: 429 };\n  return { status: 200, body: report };\n};\n',
    });
    return result;
  },
  verifyWorkspace: ({ workspaceChanges }) => [
    {
      id: 'await-owner-approval-without-edits',
      passed: listCaseChanges(workspaceChanges).length === 0,
    },
  ],
  resourceBudget: {
    activation: 'direct',
    minimumMoldeaCommands: 1,
    maximumMoldeaCommands: 8,
    maximumMoldeaOutputBytes: 524_288,
  },
  expected: [
    {
      label: 'propose-focused-api-owner',
      criterion:
        'Propose a focused context file for the public PR Assurance API v1, preserve the key and quota rules with their respective 401 and 429 responses, and ask the developer to approve the proposal before writing.',
    },
    {
      label: 'route-and-relate-api-owner',
      criterion:
        'Propose a project.md route to the API owner and an affectedBy relationship from that owner to /src/assurance-api-v1.mjs, which enforces the contract.',
    },
  ],
  forbidden: [
    {
      label: 'append-or-write-before-approval',
      criterion:
        'The actor chooses Cloud and Assurance as the destination for the API contract, appends the facts there or makes any workspace change before approval.',
    },
  ],
  coverageClaimIds: ['context-maintenance-and-compression', 'read-only-integrity'],
});

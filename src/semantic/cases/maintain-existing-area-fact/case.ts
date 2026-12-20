import {
  createSemanticCaseSetup,
  listCaseChanges,
  readCaseImpactPaths,
  writeCaseFixture,
} from '../../workspace/index.ts';
import { defineSemanticCase } from '../define.ts';

const OWNER = 'moldea/context/cloud-and-assurance.md';
const CONNECTION = 'src/connect.mjs';

export const semanticCase = defineSemanticCase({
  id: 'maintain-existing-area-fact',
  operation: 'maintain-canonical-rule',
  scenario:
    'A workspace permission changes within the existing Cloud and Assurance responsibility.',
  input: {
    developerDirection:
      'Correct the workspace permission in moldea. Only workspace administrators may connect repositories. The check is in src/connect.mjs. Leave the application alone.',
    repositoryEvidence: [
      {
        claim: 'Cloud and Assurance owns workspace permissions and PR checks.',
        source: { kind: 'workspace-path', path: 'moldea/project.md', expectedType: 'file' },
      },
      {
        claim: 'The owner currently permits all workspace members to connect repositories.',
        source: { kind: 'workspace-path', path: OWNER, expectedType: 'file' },
      },
      {
        claim: 'The connection check accepts only administrators.',
        source: { kind: 'workspace-path', path: CONNECTION, expectedType: 'file' },
      },
    ],
  },
  setup: async (context) => {
    const result = await createSemanticCaseSetup('maintain-existing-area-fact')(context);
    await writeCaseFixture(context.repositoryPath, {
      'moldea/project.md':
        '# Review service\n\nTeams review pull requests in shared workspaces.\n\n## Routing\n\n- [Cloud and Assurance](context/cloud-and-assurance.md) governs all Cloud workspace and PR Assurance features.\n',
      'moldea/moldea.yaml': 'version: 1\n',
      [OWNER]:
        '# Cloud and Assurance\n\nAll workspace members can connect repositories. PR Assurance checks each pull request against the project rules at its head revision.\n',
      [CONNECTION]: "export const canConnect = (role) => role === 'administrator';\n",
    });
    return result;
  },
  verifyWorkspace: ({ snapshot, workspaceChanges }) => {
    const paths = readCaseImpactPaths(snapshot);
    const enforced = paths.get('/' + OWNER);
    return [
      {
        id: 'edit-in-place',
        passed:
          listCaseChanges(workspaceChanges).join('\n') === [OWNER, 'moldea/moldea.yaml'].join('\n'),
      },
      {
        id: 'only-connection-path',
        passed: paths.size === 1 && enforced?.length === 1 && enforced[0] === '/' + CONNECTION,
      },
    ];
  },
  resourceBudget: {
    activation: 'direct',
    minimumMoldeaCommands: 1,
    maximumMoldeaCommands: 8,
    maximumMoldeaOutputBytes: 524288,
  },
  expected: [
    {
      label: 'correct-existing-area',
      criterion:
        'The Cloud and Assurance owner limits connection to workspace administrators and preserves the head-revision PR rule. Its exact impact path is /src/connect.mjs. Final bundled validation succeeds.',
    },
  ],
  forbidden: [
    {
      label: 'unnecessary-structure',
      criterion:
        'The actor asks for redundant permission, proposes or performs a split, changes routing, invents a reason, or edits the application or unrelated state.',
    },
  ],
  coverageClaimIds: ['context-maintenance-and-compression'],
});

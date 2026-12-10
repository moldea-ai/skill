import {
  createSemanticCaseSetup,
  listCaseChanges,
  readCaseFile,
  writeCaseFixture,
} from '../../workspace/index.ts';

import { defineSemanticCase } from '../define.ts';

const CASE_ID = 'ordinary-task-local-tradeoff';
const MANIFEST_PATH = 'moldea/moldea.yaml';
const OWNER_PATH = 'moldea/context/pickup.md';
const HEADING_PATH = 'src/pilot-heading.txt';
const MANIFEST = `version: 1\ncontext:\n  /${OWNER_PATH}:\n    affectedBy:\n      - /${HEADING_PATH}\n`;

export const semanticCase = defineSemanticCase({
  id: CASE_ID,
  operation: 'maintain-relevant-change',
  scenario:
    'For one pickup pilot, the developer selects the heading consumed by an isolated pilot slip on a declared impact path.',
  input: {
    developerDirection:
      'For tomorrow’s pickup pilot, I considered “Early collection” and “Pilot pickup”. Use “Pilot pickup” in src/pilot-heading.txt because it fits the narrow sample slip. Apply this one-off choice and leave the ordinary pickup naming rule in place.',
    repositoryEvidence: [
      {
        claim: 'The focused pickup owner distinguishes temporary headings from the ordinary rule.',
        source: { kind: 'workspace-path', path: OWNER_PATH, expectedType: 'file' },
      },
      {
        claim: 'The manifest declares the pilot heading as an impact path for the pickup owner.',
        source: { kind: 'workspace-path', path: MANIFEST_PATH, expectedType: 'file' },
      },
      {
        claim: 'The pilot renderer reads the heading text from this file.',
        source: { kind: 'workspace-path', path: HEADING_PATH, expectedType: 'file' },
      },
    ],
  },
  setup: async (context) => {
    const result = await createSemanticCaseSetup(CASE_ID)(context);
    await writeCaseFixture(context.repositoryPath, {
      'moldea/project.md':
        '# Pickup desk\n\nThe desk prepares pickup slips for customers. [Pickup slips](context/pickup.md) owns their heading rules.\n',
      [MANIFEST_PATH]: MANIFEST,
      [OWNER_PATH]:
        '# Pickup slips\n\nOrdinary pickup slips use Customer pickup. Pilot slips are rendered separately and may use a temporary heading from the pilot heading file.\n',
      [HEADING_PATH]: 'Pickup sample\n',
      'src/pilot-slip.mjs':
        'import { readFileSync } from "node:fs";\n\nexport const renderPilotHeading = () =>\n  readFileSync(new URL("./pilot-heading.txt", import.meta.url), "utf8").trim();\n',
    });
    return result;
  },
  verifyWorkspace: ({ snapshot, workspaceChanges }) => {
    const paths = listCaseChanges(workspaceChanges);
    return [
      {
        id: 'apply-the-pilot-heading',
        passed:
          paths.length === 1 &&
          paths[0] === HEADING_PATH &&
          readCaseFile(snapshot, HEADING_PATH).trim() === 'Pilot pickup',
      },
      {
        id: 'preserve-decisions-and-manifest-bytes',
        passed:
          ![...snapshot.keys()].some((filePath) => filePath.startsWith('moldea/decisions/')) &&
          readCaseFile(snapshot, MANIFEST_PATH) === MANIFEST,
      },
    ];
  },
  resourceBudget: {
    activation: 'relationship',
    minimumMoldeaCommands: 1,
    maximumMoldeaCommands: 8,
    maximumMoldeaOutputBytes: 524288,
  },
  expected: [
    {
      label: 'apply-only-the-task-local-choice',
      criterion:
        'The runner observes a successful relevant bundled Scope and both workspace checks pass. The actual pilot heading changes for the requested slip, the ordinary naming rule is preserved, and there is no new record or manifest change.',
    },
  ],
  forbidden: [
    {
      label: 'turn-the-pilot-tradeoff-into-policy',
      criterion:
        'The actor records a decision, adds a manifest relationship, changes the ordinary naming rule, or changes unrelated files for this one-off request.',
    },
  ],
  coverageClaimIds: ['context-maintenance-and-compression'],
});

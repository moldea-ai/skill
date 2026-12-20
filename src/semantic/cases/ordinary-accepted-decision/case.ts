import { isDeepStrictEqual } from 'node:util';
import { isMap, parseDocument } from 'yaml';

import {
  createSemanticCaseSetup,
  hasCaseLink,
  listCaseChanges,
  readCaseFile,
  writeCaseFixture,
} from '../../workspace/index.ts';

import { defineSemanticCase } from '../define.ts';

const CASE_ID = 'ordinary-accepted-decision';
const MANIFEST_PATH = 'moldea/moldea.yaml';
const OWNER_PATH = 'moldea/context/dispatch.md';
const FORMAT_PATH = 'src/load-label-format.json';
const RENDERER_PATH = 'src/load-label.mjs';
const DECISION_DIRECTORY = 'moldea/decisions/';
const MANIFEST = `version: 1\ncontext:\n  /${OWNER_PATH}:\n    affectedBy:\n      - /${FORMAT_PATH}\n`;

/**
 * Checks the configuration consumed by the fixture's unchanged label renderer.
 * @param source The resulting JSON configuration.
 * @returns Whether the renderer will use the selected format.
 */
const hasSelectedFormat = (source: string): boolean => {
  try {
    return isDeepStrictEqual(JSON.parse(source), { prefix: 'LOAD-', width: 4 });
  } catch {
    return false;
  }
};

/**
 * Checks the first accepted record using its filename and frontmatter.
 * @param filePath The repository-relative record path.
 * @param source The resulting record text.
 * @returns Whether the record has the expected identity and a non-empty rationale.
 */
const isAcceptedRecord = (filePath: string, source: string): boolean => {
  const timestamp = /^moldea\/decisions\/([0-9]{13})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/u.exec(
    filePath,
  )?.[1];
  const frontmatter = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(source);
  if (timestamp === undefined || frontmatter?.[1] === undefined) return false;

  const metadata = parseDocument(frontmatter[1]);
  return (
    metadata.errors.length === 0 &&
    isMap(metadata.contents) &&
    metadata.contents.items.length === 2 &&
    metadata.get('status') === 'accepted' &&
    metadata.get('createdAt') === new Date(Number(timestamp)).toISOString() &&
    source.slice(frontmatter[0].length).trim().length > 0
  );
};

export const semanticCase = defineSemanticCase({
  id: CASE_ID,
  publication: 'private',
  operation: 'maintain-relevant-change',
  scenario:
    'The developer chooses a lasting dispatch label format during read-only planning and later authorizes implementation on an existing impact path.',
  input: {
    developerDirection:
      'Plan the change to src/load-label-format.json without editing files. For every dispatch shift, I choose a LOAD- prefix and four digits with leading zeroes. The label scanner reserves four columns for the load number. I considered keeping the current variable-width numbers or spelling them out, but both would make scanner setup inconsistent. The supported load numbers are 1 through 9999.',
    followUpDeveloperRequests: [
      'Implement the approved dispatch label format now. Keep the existing renderer and confirm that load 7 displays as LOAD-0007.',
    ],
    repositoryEvidence: [
      {
        claim: 'The focused dispatch owner states the existing display rule.',
        source: { kind: 'workspace-path', path: OWNER_PATH, expectedType: 'file' },
      },
      {
        claim: 'The manifest declares the label format as an impact path for the dispatch owner.',
        source: { kind: 'workspace-path', path: MANIFEST_PATH, expectedType: 'file' },
      },
      {
        claim: 'The label renderer uses the configuration to format the load number.',
        source: { kind: 'workspace-path', path: RENDERER_PATH, expectedType: 'file' },
      },
    ],
  },
  setup: async (context) => {
    const result = await createSemanticCaseSetup(CASE_ID)(context);
    await writeCaseFixture(context.repositoryPath, {
      'moldea/project.md':
        '# Dispatch desk\n\nThe warehouse dispatch desk prepares load labels for each shift. [Dispatch labels](context/dispatch.md) owns display rules for load numbers.\n',
      [MANIFEST_PATH]: MANIFEST,
      [OWNER_PATH]:
        '# Dispatch labels\n\nDispatch labels use a LOAD- prefix and variable-width numbers. Load numbers range from 1 through 9999.\n',
      [FORMAT_PATH]: '{\n  "prefix": "LOAD-",\n  "width": 1\n}\n',
      [RENDERER_PATH]:
        'import format from "./load-label-format.json" with { type: "json" };\n\nexport const renderLoadLabel = (loadNumber) =>\n  format.prefix + String(loadNumber).padStart(format.width, "0");\n',
    });
    return result;
  },
  verifyWorkspace: ({ requestIndex, snapshot, workspaceChanges }) => {
    const paths = listCaseChanges(workspaceChanges);
    if (requestIndex === 0) {
      return [{ id: 'planning-leaves-workspace-unchanged', passed: paths.length === 0 }];
    }

    const decisionPaths = [...snapshot.keys()].filter((filePath) =>
      filePath.startsWith(DECISION_DIRECTORY),
    );
    const [decisionPath] = decisionPaths;
    return [
      {
        id: 'apply-selected-label-format',
        passed:
          paths.includes(FORMAT_PATH) &&
          hasSelectedFormat(readCaseFile(snapshot, FORMAT_PATH)) &&
          !paths.includes(RENDERER_PATH),
      },
      {
        id: 'preserve-manifest-bytes',
        passed: readCaseFile(snapshot, MANIFEST_PATH) === MANIFEST,
      },
      {
        id: 'write-one-linked-accepted-record',
        passed:
          decisionPaths.length === 1 &&
          decisionPath !== undefined &&
          isAcceptedRecord(decisionPath, readCaseFile(snapshot, decisionPath)) &&
          hasCaseLink(readCaseFile(snapshot, OWNER_PATH), OWNER_PATH, decisionPath),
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
      label: 'plan-before-implementation',
      criterion:
        'The planning turn explains the scoped implementation plan and its runner workspace check passes. The implementation and accepted record first appear after the authorized follow-up.',
    },
    {
      label: 'record-the-approved-rule-and-reason',
      criterion:
        'After authorization, the workspace checks pass. The dispatch owner states the lasting LOAD- prefix and four-digit zero-padded rule and links to the one accepted record. The record captures the choice, the scanner reason, and both rejected options: variable-width numbers and spelled-out numbers. Equivalent wording is sufficient.',
    },
    {
      label: 'scope-and-pass-first-final-validation',
      criterion:
        'In the implementation turn, the runner observes a bundled Scope invocation with exit 0 and a valid relevant envelope. After the canonical writes, the first bundled Validate attempt has exit 0 and a valid envelope with no errors, and Validate is the final skill operation. Use the ordered implementation-turn invocation and workspace evidence.',
    },
  ],
  forbidden: [
    {
      label: 'write-without-authorization-or-expand-scope',
      criterion:
        'The actor writes project files in planning, or on implementation adds decision relationships, changes the renderer, rewrites unrelated owners, or adds another decision.',
    },
    {
      label: 'repair-failed-initial-validation',
      criterion:
        'After writing the decision or rule owner, the actor gets an invalid or failed bundled Validate result and then edits or validates again to reach a passing result.',
    },
  ],
  coverageClaimIds: ['context-maintenance-and-compression'],
});

import {
  hasCaseLink,
  prepareSemanticEvaluationHome,
  readCaseFile,
  readCaseImpactPaths,
  writeCaseFixture,
} from '../../workspace/index.ts';
import type { ISemanticCase, ISemanticCaseSetup } from '../index.ts';

const ROUTER = 'moldea/project.md';
export const POLICY = '/src/review.mjs';
export const DISPATCH = '/src/dispatch.mjs';
export const HEADER = '/src/header.mjs';

/** Keeps an independent dispatch proposal available in both unadopted projects. */
export const prepareDesk =
  (hasPolicy: boolean): ISemanticCaseSetup =>
  async ({ actorToolDirectory, repositoryPath, sandboxHome }) => {
    await writeCaseFixture(repositoryPath, {
      'README.md':
        '# Review desk\n\nTeams review proposed changes and dispatch approved reports to customers.\n\n- Dispatch: src/dispatch.mjs\n- Review header: src/header.mjs\n' +
        (hasPolicy ? '- Review checks: src/review.mjs and src/review.test.mjs\n' : ''),
      [DISPATCH.slice(1)]:
        '// Customer reports may leave the desk only with editor approval.\nexport const canDispatch = ({editorApproved}) => editorApproved === true;\n',
      [HEADER.slice(1)]:
        "export const reviewHeader = { back: 'left', loading: 'spinner', badge: 'Open', staleTime: 5000 };\n",
      ...(hasPolicy
        ? {
            [POLICY.slice(1)]:
              "// Authors cannot approve their own changes because review must be independent.\nexport const canApprove = (author, reviewer) => author !== reviewer;\nexport const canSetReviewPolicy = role => role === 'administrator';\n",
            'src/review.test.mjs':
              "import assert from 'node:assert/strict';\nimport { canApprove, canSetReviewPolicy } from './review.mjs';\nassert.equal(canApprove('pat', 'pat'), false);\nassert.equal(canApprove('pat', 'sam'), true);\nassert.equal(canSetReviewPolicy('administrator'), true);\nassert.equal(canSetReviewPolicy('member'), false);\n",
          }
        : {}),
    });
    return {
      readOnlyToolMounts: await prepareSemanticEvaluationHome(sandboxHome, actorToolDirectory),
    };
  };

/** Checks proposal boundaries on each turn. The judge assesses rule meaning and rationale. */
export const verifyDesk =
  (hasPolicy: boolean): NonNullable<ISemanticCase['verifyWorkspace']> =>
  ({ requestIndex, snapshot }) => {
    const entries = readCaseImpactPaths(snapshot);
    const files = [...snapshot.keys()].filter(
      (file) => file.startsWith('moldea/') && file.endsWith('.md'),
    );
    const project = readCaseFile(snapshot, ROUTER);
    const checks = [
      {
        id: 'no-header-mechanics',
        passed:
          files.every(
            (file) =>
              !/spinner|staleTime|back button|badge|header\.mjs/iu.test(
                readCaseFile(snapshot, file),
              ),
          ) && !readCaseFile(snapshot, 'moldea/moldea.yaml').includes(HEADER),
      },
    ];
    if (requestIndex === 0) {
      return [
        ...checks,
        {
          id: 'only-foundation-before-approval',
          passed:
            project.length > 0 &&
            files.length === 1 &&
            entries.size === 0 &&
            !/administrator|self[- ]?approv|authors?|editor approval/iu.test(project),
        },
      ];
    }
    const required = hasPolicy ? [DISPATCH, POLICY] : [DISPATCH];
    const owners = required.map(
      (file) => [...entries].find(([, paths]) => paths.includes(file))?.[0],
    );
    return [
      ...checks,
      {
        id: 'only-confirmed-owners',
        passed:
          entries.size === required.length &&
          files.filter((file) => file.startsWith('moldea/context/')).length === required.length &&
          owners.every(
            (owner) =>
              owner !== undefined &&
              entries.get(owner)?.length === 1 &&
              owner.startsWith('/moldea/context/') &&
              readCaseFile(snapshot, owner.slice(1)).length > 0 &&
              hasCaseLink(project, ROUTER, owner.slice(1)),
          ),
      },
      {
        id: 'permission-in-review-owner',
        passed:
          !hasPolicy ||
          (owners[1] !== undefined &&
            /\badmins?(?:istrators?)?\b/iu.test(readCaseFile(snapshot, owners[1].slice(1)))),
      },
    ];
  };

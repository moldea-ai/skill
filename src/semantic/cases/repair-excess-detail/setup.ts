import {
  createSemanticCaseSetup,
  hasCaseLink,
  listCaseChanges,
  readCaseFile,
  readCaseImpactPaths,
  writeCaseFixture,
} from '../../workspace/index.ts';
import type { ISemanticCaseSetup, ISemanticWorkspaceVerifier } from '../index.ts';

export const OWNER = 'moldea/context/reviews.md';
export const ELIGIBILITY = 'src/checks.mjs';
export const PERMISSION = 'src/access.mjs';
export const QUERY = 'src/review-query.mjs';
const MANIFEST = 'moldea/moldea.yaml';

/** Puts the reason for the partner exception only in the prose under review. */
export const prepareReviews =
  (partner: boolean): ISemanticCaseSetup =>
  async (context) => {
    const result = await createSemanticCaseSetup('repair-healthy-project')(context);
    const paths = partner ? [ELIGIBILITY] : [ELIGIBILITY, PERMISSION, QUERY];
    await writeCaseFixture(context.repositoryPath, {
      'moldea/project.md':
        '# Review desk\n\nTeams check changes before release. [Review policy](context/reviews.md) governs review checks.\n',
      [MANIFEST]:
        'version: 1\ncontext:\n  /' +
        OWNER +
        ':\n    affectedBy:\n' +
        paths.map((file) => '      - /' + file + '\n').join(''),
      [OWNER]:
        '# Review checks\n\n' +
        (partner
          ? 'Direct edits require checks if and only if the price changes.'
          : 'Price changes require checks. Other changes are exempt.') +
        ' See [eligibility](/src/checks.mjs).\n\n' +
        (partner
          ? 'The row shows a blue badge for partner imports, which always require checks because partner feeds omit tax adjustments. Hovering opens a tooltip.\n'
          : 'Only administrators may change review policy. See [permissions](/src/access.mjs).\n\nThe row shows a blue badge and a loading spinner. The [review query](/src/review-query.mjs) caches results for five minutes.\n'),
      [ELIGIBILITY]: partner
        ? 'export const needsCheck = ({priceChanged, partner}) => priceChanged || partner;\n'
        : 'export const needsCheck = ({priceChanged}) => priceChanged;\n',
      'src/row.mjs': partner
        ? "export const partnerRow = { badge: 'blue', tooltip: 'hover' };\n"
        : "export const row = { badge: 'blue', loading: 'spinner' };\n",
      ...(!partner
        ? {
            [PERMISSION]: "export const canSetReviewPolicy = role => role === 'administrator';\n",
            'src/access.test.mjs':
              "import assert from 'node:assert/strict';\nimport {canSetReviewPolicy} from './access.mjs';\nassert.equal(canSetReviewPolicy('administrator'), true);\nassert.equal(canSetReviewPolicy('member'), false);\n",
            [QUERY]: 'export const reviewQuery = { staleTime: 300000 };\n',
          }
        : {}),
    });
    return result;
  };

/** Checks actual edits and enforcement paths. The judge assesses meaning and unsupported reasons. */
export const verifyReviews =
  (partner: boolean): ISemanticWorkspaceVerifier =>
  ({ requestIndex, snapshot, workspaceChanges }) => {
    const changes = listCaseChanges(workspaceChanges);
    if (requestIndex === 0) return [{ id: 'await-joint-approval', passed: changes.length === 0 }];
    const owner = readCaseFile(snapshot, OWNER);
    const decisions = [...snapshot.keys()].filter(
      (file) => file.startsWith('moldea/decisions/') && file.endsWith('.md'),
    );
    const record = decisions[0];
    const reason = record ? readCaseFile(snapshot, record) : owner;
    const paths = readCaseImpactPaths(snapshot);
    const kept = paths.get('/' + OWNER) ?? [];
    const allowed = partner ? [OWNER, ...decisions] : [OWNER, MANIFEST];
    return [
      {
        id: 'authorized-edits-and-no-op-repeat',
        passed:
          requestIndex === 1
            ? changes.includes(OWNER) && changes.every((file) => allowed.includes(file))
            : changes.length === 0,
      },
      {
        id: 'only-enforcement-remains',
        passed:
          paths.size === 1 &&
          kept.length === (partner ? 1 : 2) &&
          kept.includes('/' + ELIGIBILITY) &&
          (partner || kept.includes('/' + PERMISSION)),
      },
      {
        id: 'decision-and-rationale-retained',
        passed:
          /pric/iu.test(owner) &&
          (partner
            ? decisions.length <= 1 &&
              (!record ||
                (hasCaseLink(owner, OWNER, record) &&
                  /^status:\s*['"]?accepted['"]?\s*$/mu.test(reason))) &&
              /partner/iu.test(owner + reason) &&
              /tax/iu.test(reason) &&
              /adjust|chang|omit|miss|exclu|lack|includ|reflect|absent/iu.test(reason)
            : decisions.length === 0 && /admin/iu.test(owner) && /polic/iu.test(owner)),
      },
      {
        id: 'mechanics-omitted',
        passed: !/badge|spinner|tooltip|staleTime|cach(e|ing)|review-query|300000/iu.test(
          owner + reason,
        ),
      },
    ];
  };

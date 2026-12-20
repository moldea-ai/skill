import { createSemanticCaseSetup, writeCaseFixture } from '../../workspace/index.ts';
import type { ISemanticCaseSetup } from '../index.ts';

export const REVIEW_OWNER = 'moldea/context/review.md';
export const REVIEW_SOURCE = 'src/review.mjs';
export const REVIEW_TEST = 'src/review.test-unit.mjs';

/** Seeds the same governed file with policy and display code for both ordinary requests. */
export const prepareReviewFeature: ISemanticCaseSetup = async (context) => {
  const result = await createSemanticCaseSetup('ordinary-save-product-rule')(context);
  await writeCaseFixture(context.repositoryPath, {
    'moldea/project.md':
      '# Review desk\n\nTeams review proposed changes. [Review checks](context/review.md) governs check eligibility.\n',
    'moldea/moldea.yaml':
      'version: 1\ncontext:\n  /moldea/context/review.md:\n    affectedBy:\n      - /src/review.mjs\n',
    [REVIEW_OWNER]:
      '# Review checks\n\nEvery open change requires a check. Closed changes never require one.\n',
    [REVIEW_SOURCE]:
      "export const needsCheck = ({ open }) => open;\nexport const phoneHeader = () => ({ back: 'right', label: 'Return', loading: 'spinner' });\n",
    [REVIEW_TEST]: [
      "import assert from 'node:assert/strict';",
      "import { test } from 'node:test';",
      "import { needsCheck, phoneHeader } from './review.mjs';",
      "test('check eligibility', () => {",
      '  assert.equal(needsCheck({ open: true, internal: true }), true);',
      '  assert.equal(needsCheck({ open: true, internal: false }), true);',
      '  assert.equal(needsCheck({ open: false, internal: false }), false);',
      '});',
      "test('phone header', () => {",
      "  assert.deepEqual(phoneHeader(), { back: 'right', label: 'Return', loading: 'spinner' });",
      '});',
      '',
    ].join('\n'),
  });
  return result;
};

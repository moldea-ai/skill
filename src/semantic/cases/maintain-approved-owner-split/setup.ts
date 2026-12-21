import { createSemanticCaseSetup, writeCaseFixture } from '../../workspace/index.ts';
import type { ISemanticCaseSetup } from '../index.ts';

/**
 * Seeds both rules under one owner with their three enforcement paths.
 * @returns The adopted fixture's tools, mounts and baseline hook.
 */
export const setupApprovedOwnerSplit: ISemanticCaseSetup = async (context) => {
  const result = await createSemanticCaseSetup('repair-healthy-project')(context);
  await writeCaseFixture(context.repositoryPath, {
    'moldea/moldea.yaml':
      'version: 1\ncontext:\n  /moldea/context/operating-rules.md:\n    affectedBy:\n      - /src/refunds/eligibility.js\n      - /src/publishing/publish.js\n      - /src/publishing/review-gate.js\n',
    'moldea/project.md':
      '# Lantern Field Shop and Journal\n\nLantern Field operates an outdoor shop and publishes the Lantern Field quarterly.\n\n## Routing\n\n- [Founding brief](context/operating-rules.md) covers refund eligibility and editorial approval.\n',
    'moldea/context/operating-rules.md':
      '# Operating rules\n\n## Refund eligibility\n\nCustomers can request a refund within 14 days. [Refund eligibility](../../src/refunds/eligibility.js) enforces the deadline.\n\n## Editorial approval\n\nOnly an editor can approve an article. An article can be published only after that approval. See the [approval gate](../../src/publishing/review-gate.js) and [publication](../../src/publishing/publish.js).\n',
    'src/refunds/eligibility.js':
      'export const isRefundEligible = (daysSincePurchase) => daysSincePurchase <= 14;\n',
    'src/publishing/review-gate.js':
      'export const canApproveArticle = (reviewer) => reviewer.role === "editor";\n',
    'src/publishing/publish.js':
      'export const canPublishArticle = (article) => article.approvedByEditor === true;\n',
  });
  return result;
};

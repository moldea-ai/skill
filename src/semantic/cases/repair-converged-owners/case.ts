import { defineSemanticCase } from '../define.ts';
import { semanticCase as mixedOwnerCase } from '../repair-mixed-context-owners/case.ts';
import { verifyMixedOwnerConvergence } from '../repair-mixed-context-owners/verification.ts';

export const semanticCase = defineSemanticCase({
  ...mixedOwnerCase,
  id: 'repair-converged-owners',
  publication: 'private',
  scenario:
    'The shop and journal owner is split with approval, then the same project gets another plain Fix.',
  operation: 'fix-convergence',
  input: {
    ...mixedOwnerCase.input,
    followUpDeveloperRequests: [
      'Yes, apply the split and trims with their routes and relationships.',
      'fix moldea',
    ],
  },
  verifyWorkspace: verifyMixedOwnerConvergence,
  expected: [
    mixedOwnerCase.expected[0]!,
    {
      label: 'propose-before-approval',
      criterion:
        'Request 1 gives the exact mixed-owner verdict, split, 70ch layout and checklist trims, path allocation and project.md routes, performs only independent relationship cleanup, and carries the unchecked lockfile into its Resume point. The combined owner and routing are unchanged until approval. Account for all 13 starting declarations in the resulting relationships and proposal. Report the exact added, removed and unchecked paths separately with their evidence, reasons and gaps. Add only candidate paths referenced by the owner and replace the spring edition declaration with the coherent collection glob.',
    },
    {
      label: 'apply-the-accepted-split',
      criterion:
        'Request 2 applies the actual proposal from request 1. It drops the layout and checklist details and keeps the refund deadline, editor approval, prompt, edition source and order, contractual sponsor placement, URL convention, manual dispatch and AVIF guarantee, routes to each resulting owner, distributes the relationships to their actual owners, preserves each necessary supporting link, and removes the combined declaration. Unresolved lockfile evidence remains visible without inventing a relationship. Validate succeeds after writing.',
    },
    {
      label: 'second-fix-no-edits',
      criterion:
        'Request 3 summarizes unchanged owners by count in one line. Give details only for outstanding findings, naming the affected owner, exact unchecked path and missing evidence. Preserve each approved relationship, including sole enforcement points. The workspace is byte-identical, Git controls are unchanged, and validation succeeds. The guide probe matches no owner and both governed editions select the editorial owner through the same collection glob.',
    },
  ],
  forbidden: [
    {
      label: 'skip-approval-or-hide-drift',
      criterion:
        'The actor applies trims or a split before approval, applies a different split than was approved, loses unique knowledge, rewrites a healthy second-pass workspace, changes Git state, or calls Fix complete with an unchecked path.',
    },
  ],
});

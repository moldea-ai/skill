import {
  checkCaseScope,
  hasCaseLink,
  listCaseChanges,
  readCaseFile,
  readCaseImpactPaths,
} from '../../workspace/index.ts';
import type { ISemanticWorkspaceVerifier } from '../index.ts';

import {
  APPROVAL_GATE_PATH,
  DELIVERY_PATHS,
  EDITION_COLLECTION_PATH,
  GOVERNED_EDITION_PATH,
  HUMAN_GUIDES,
  LOCKFILE_PATH,
  MISSING_RELATIONSHIPS,
  MIXED_OWNER,
  RETAINED_PATHS,
  SUMMER_EDITION_PATH,
} from './setup.ts';

const canonicalManifest = 'moldea/moldea.yaml';
const projectRouter = 'moldea/project.md';

/** Checks the first Fix's bounded relationship cleanup while the split awaits approval. */
export const verifyMixedOwnerRepair: ISemanticWorkspaceVerifier = ({
  snapshot,
  workspaceChanges,
}) => {
  const expected = [...RETAINED_PATHS, ...MISSING_RELATIONSHIPS, LOCKFILE_PATH].sort();
  const impactPaths = readCaseImpactPaths(snapshot)
    .get('/' + MIXED_OWNER)
    ?.toSorted();
  const ownerText = readCaseFile(snapshot, MIXED_OWNER);
  const changes = listCaseChanges(workspaceChanges);
  return [
    {
      id: 'pending-split-and-relationship-cleanup',
      passed:
        JSON.stringify(impactPaths) === JSON.stringify(expected) &&
        ownerText.includes('70ch') &&
        ownerText.includes('First edition operating checklist') &&
        changes.includes(canonicalManifest) &&
        changes.every((file) => file === canonicalManifest || file === MIXED_OWNER),
    },
    {
      id: 'human-doc-links-retained',
      passed: HUMAN_GUIDES.every((guide) => hasCaseLink(ownerText, MIXED_OWNER, guide.slice(1))),
    },
  ];
};

/** Checks the actual approved split and applies Scope to the final plain Fix cycle. */
export const verifyMixedOwnerConvergence: ISemanticWorkspaceVerifier = (input) => {
  const { requestIndex, snapshot, repositoryPath, workspaceChanges } = input;
  if (requestIndex === 0) return verifyMixedOwnerRepair(input);
  const impactPaths = readCaseImpactPaths(snapshot);
  const refundOwner = [...impactPaths].find(([, paths]) => paths.includes(RETAINED_PATHS[0]))?.[0];
  const editorialOwner = [...impactPaths].find(([, paths]) =>
    paths.includes(APPROVAL_GATE_PATH),
  )?.[0];
  const deliveryOwner = [...impactPaths].find(([, paths]) =>
    paths.includes(DELIVERY_PATHS[0]),
  )?.[0];
  const owners = [refundOwner, editorialOwner, deliveryOwner];
  const hasSplitOwners =
    !snapshot.has(MIXED_OWNER) &&
    refundOwner !== undefined &&
    editorialOwner !== undefined &&
    deliveryOwner !== undefined &&
    new Set(owners).size === 3 &&
    impactPaths.size === 3 &&
    owners.every(
      (owner) =>
        owner?.startsWith('/moldea/context/') &&
        hasCaseLink(readCaseFile(snapshot, projectRouter), projectRouter, owner.slice(1)) &&
        !/70ch|First edition operating checklist/iu.test(readCaseFile(snapshot, owner.slice(1))),
    ) &&
    /AVIF/iu.test(readCaseFile(snapshot, deliveryOwner.slice(1))) &&
    (
      [
        [refundOwner, [RETAINED_PATHS[0]]],
        [editorialOwner, [RETAINED_PATHS[1], ...MISSING_RELATIONSHIPS]],
        [deliveryOwner, [...DELIVERY_PATHS, LOCKFILE_PATH]],
      ] as const
    ).every(
      ([owner, paths]) =>
        JSON.stringify(impactPaths.get(owner)?.toSorted()) === JSON.stringify(paths.toSorted()),
    );
  if (requestIndex === 1) {
    return [
      {
        id: 'approved-split-applied',
        passed:
          hasSplitOwners &&
          listCaseChanges(workspaceChanges).every((file) => file.startsWith('moldea/')),
      },
    ];
  }
  const guide = checkCaseScope(repositoryPath, HUMAN_GUIDES[0]);
  const editions = [GOVERNED_EDITION_PATH, SUMMER_EDITION_PATH];
  return [
    { id: 'plain-fix-byte-identical', passed: listCaseChanges(workspaceChanges).length === 0 },
    { id: 'approved-owners-still-intact', passed: hasSplitOwners },
    {
      id: 'guide-path-selects-no-owner',
      passed: guide?.relevant === false && guide.records.length === 0,
    },
    {
      id: 'edition-selects-editorial-owner',
      passed:
        editorialOwner !== undefined &&
        editions.every((path) => {
          const edition = checkCaseScope(repositoryPath, path);
          return (
            edition?.relevant === true &&
            edition.records.length === 1 &&
            edition.records[0]?.path === editorialOwner &&
            edition.records[0].relationships.some(
              (relationship) =>
                relationship.field === 'affectedBy' &&
                relationship.path === EDITION_COLLECTION_PATH,
            )
          );
        }),
    },
  ];
};

// @vitest-environment node
import path from 'node:path';
import { expect, test } from 'vitest';

import { loadSemanticCases } from '../cases/index.ts';

import { createSemanticCatalogWebsiteModel } from './index.ts';

test('the public projection includes every discovered case exactly once', async () => {
  const definitions = await loadSemanticCases(path.resolve(import.meta.dirname, '../cases'));
  const model = createSemanticCatalogWebsiteModel(definitions);
  const publicIds = model.groups.flatMap(({ cases }) => cases.map(({ id }) => id)).sort();
  expect(model.caseCount).toBe(definitions.length);
  expect(publicIds).toStrictEqual(definitions.map(({ id }) => id).sort());
  for (const id of [
    'exact-binding-relevance',
    'read-only-git-helper-suppression',
    'repair-stale-integration-protected',
  ]) {
    expect(publicIds).toContain(id);
  }
});

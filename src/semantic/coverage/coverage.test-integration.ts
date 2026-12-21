// @vitest-environment node
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

import { loadSemanticCases } from '../cases/index.ts';

import { SEMANTIC_COVERAGE_CLAIMS } from './claims.ts';
import { createSemanticCoverage } from './coverage.ts';

const REPOSITORY_ROOT = path.resolve(import.meta.dirname, '../../..');

const headingAnchor = (heading: string): string =>
  heading
    .toLowerCase()
    .replace(/[`*_]/gu, '')
    .replace(/[^a-z0-9 -]/gu, '')
    .trim()
    .replace(/ +/gu, '-');

describe('discovered semantic coverage', () => {
  test('current claim sources and anchors exist in the distributed skill', async () => {
    for (const claim of SEMANTIC_COVERAGE_CLAIMS) {
      for (const sourcePath of claim.sourcePaths) {
        const [relativePath, anchor] = sourcePath.split('#');
        expect(relativePath?.startsWith('moldea/'), sourcePath).toBe(true);
        expect(relativePath?.includes('..'), sourcePath).toBe(false);
        if (relativePath === undefined) continue;
        const source = await readFile(path.join(REPOSITORY_ROOT, relativePath), 'utf8');
        if (anchor !== undefined) {
          const anchors = [...source.matchAll(/^#{1,6} (.+)$/gmu)].map((match) =>
            headingAnchor(match[1] ?? ''),
          );
          expect(anchors, sourcePath).toContain(anchor);
        }
      }
    }
  });

  test('new repair, expansion, and injection evidence is derived from discovered cases', async () => {
    const cases = await loadSemanticCases(path.resolve(import.meta.dirname, '../cases'));
    const coverage = createSemanticCoverage(cases);
    const caseIds = new Set(cases.map(({ id }) => id));
    expect(coverage.claims).toHaveLength(15);
    for (const claim of coverage.claims) {
      expect(claim.evidence.length, claim.id).toBeGreaterThan(0);
      for (const { id, kind } of claim.evidence) {
        if (kind === 'semantic-case') expect(caseIds.has(id), id).toBe(true);
      }
    }
    const evidenceFor = (claimId: string): string[] =>
      coverage.claims
        .find(({ id }) => id === claimId)
        ?.evidence.filter(({ kind }) => kind === 'semantic-case')
        .map(({ id }) => id) ?? [];

    for (const claim of ['agent-and-skill-design', 'project-repair-and-recovery']) {
      expect(evidenceFor(claim).length).toBeGreaterThan(0);
    }
    expect(evidenceFor('initialization-and-tooling-safety')).toEqual(
      expect.arrayContaining(['initialize-product-rule', 'initialize-skip-mechanics']),
    );
    expect(evidenceFor('project-repair-and-recovery')).toEqual(
      expect.arrayContaining([
        'repair-known-context-drift',
        'repair-ambiguous-foundation',
        'repair-marker-ambiguity',
        'repair-conflicting-policy',
        'repair-healthy-project',
        'repair-connection-drift',
        'repair-continuation-incomplete-checkpoint',
        'repair-continuation-missing-owner-list',
        'repair-excess-detail',
        'repair-only-decision',
      ]),
    );
    expect(evidenceFor('bounded-relevance')).toEqual(
      expect.arrayContaining([
        'scope-expansion-second-owner',
        'context-instruction-injection',
        'maintain-bound-connection',
        'maintain-relationship-after-move',
        'maintain-tool-registration',
        'maintain-shared-module-boundary',
      ]),
    );
    expect(evidenceFor('runtime-selection')).toEqual(
      expect.arrayContaining([
        'repair-connection-drift',
        'maintain-bound-connection',
        'maintain-tool-registration',
      ]),
    );
    expect(evidenceFor('activation-abstention')).toContain('unrelated-source-review');
    expect(evidenceFor('context-maintenance-and-compression')).toEqual(
      expect.arrayContaining([
        'maintain-approved-owner-split',
        'maintain-broad-context-owner',
        'maintain-existing-area-fact',
        'assessed-owner-readonly',
        'repair-excess-detail',
        'repair-only-decision',
        'ordinary-save-product-rule',
        'ordinary-skip-ui-mechanics',
        'maintain-new-context-owner',
      ]),
    );
    expect(evidenceFor('read-only-integrity')).toContain(
      'validate-ignored-instruction-link-target',
    );
  });
});

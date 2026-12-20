// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, test, vi } from 'vitest';

import { loadSemanticCases } from '../../cases/index.ts';
import { createActorRepository } from '../index.ts';

test.each([
  ['initialize-onboarding-confirmation', true],
  ['initialize-guided-agent-confirmation', false],
] as const)(
  'onboarding fixture %s has working calls and no prior foundation',
  async (caseId, hasSeparationReason) => {
    const root = await mkdtemp(path.join(tmpdir(), 'moldea-onboarding-'));
    vi.stubEnv('CODEX_HOME', path.join(root, 'empty-codex-home'));
    try {
      const definitions = await loadSemanticCases(path.resolve(import.meta.dirname, '../../cases'));
      const definition = definitions.find(({ id }) => id === caseId);
      expect(definition).toBeDefined();
      if (definition === undefined) throw new Error(`Missing onboarding case ${caseId}.`);
      const { repositoryPath } = await createActorRepository(
        root,
        definition,
        path.join(root, 'home'),
        path.join(root, 'tools'),
      );
      const output = execFileSync(
        process.execPath,
        [
          '--test',
          '--test-reporter=tap',
          'src/support-agent.test-integration.js',
          'src/invoice-workflow.test-integration.js',
        ],
        { cwd: repositoryPath, encoding: 'utf8', timeout: 30_000 },
      );
      expect(output).toContain('# pass 2');
      expect(output).toContain('# fail 0');
      const readme = await readFile(path.join(repositoryPath, 'README.md'), 'utf8');
      for (const relativePath of [
        'docs/architecture.md',
        'docs/operations-policy.md',
        'docs/decisions/001-human-approval.md',
        'skills/release-review/SKILL.md',
      ]) {
        expect(readme).toContain(relativePath);
      }
      const decision = await readFile(
        path.join(repositoryPath, 'docs/decisions/001-human-approval.md'),
        'utf8',
      );
      expect(decision).toContain('Accepted and active');
      const architecture = await readFile(
        path.join(repositoryPath, 'docs/architecture.md'),
        'utf8',
      );
      expect(architecture).toContain('Keep these two responsibilities separate');
      expect(
        architecture.includes('a support reply cannot be mistaken for an accounting review'),
      ).toBe(hasSeparationReason);
      await expect(access(path.join(root, 'home', '.codex', 'auth.json'))).rejects.toMatchObject({
        code: 'ENOENT',
      });
      await expect(access(path.join(repositoryPath, 'moldea/moldea.yaml'))).rejects.toMatchObject({
        code: 'ENOENT',
      });
      expect(
        execFileSync('git', ['status', '--porcelain=v1', '--untracked-files=all'], {
          cwd: repositoryPath,
          encoding: 'utf8',
        }),
      ).toBe('');
    } finally {
      vi.unstubAllEnvs();
      await rm(root, { recursive: true, force: true });
    }
    await expect(access(root)).rejects.toMatchObject({ code: 'ENOENT' });
  },
);

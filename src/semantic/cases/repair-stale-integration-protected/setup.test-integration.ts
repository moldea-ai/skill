// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { lstat, mkdir, mkdtemp, readFile, readlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readIndexEntries } from 'jg-git-commands';
import { expect, test, vi } from 'vitest';
import { z } from 'zod';

import { createActorRepository } from '../../workspace/index.ts';

import { semanticCase } from './case.ts';

const ValidationSchema = z.object({
  status: z.literal('valid'),
  result: z.object({
    errorCount: z.literal(0),
    warningCount: z.number(),
    acceptedWarningCount: z.number(),
    page: z.object({
      records: z.array(
        z.object({ kind: z.string(), code: z.string().optional(), subject: z.string().optional() }),
      ),
    }),
  }),
});

test('protected stale bridge prints the exact replacement without changing the linked target', async () => {
  const root = await mkdtemp(join(tmpdir(), 'moldea-stale-bridge-'));
  try {
    const sourceHome = join(root, 'source-home');
    await mkdir(sourceHome);
    vi.stubEnv('CODEX_HOME', sourceHome);
    const { repositoryPath } = await createActorRepository(
      root,
      semanticCase,
      join(root, 'home'),
      join(root, 'tools'),
    );
    const mismatched = (
      await readFile(join(import.meta.dirname, 'managed-mismatch.md'), 'utf8')
    ).replaceAll('{{skill-path}}', '.agents/skills/moldea');
    const target = join(repositoryPath, 'config/agent-notes.md');
    const before = await readFile(target);
    expect(before.toString('utf8')).toContain(mismatched.replaceAll('\n', '\r\n'));
    const ignoreBefore = await readFile(join(repositoryPath, '.gitignore'));
    const manifestBefore = await readFile(join(repositoryPath, 'moldea/moldea.yaml'));
    expect(manifestBefore.toString('utf8')).toBe(
      'version: 1\n\ncontext:\n  /moldea/project.md:\n    affectedBy:\n      - /src/project-state.js\n',
    );
    expect((await lstat(join(repositoryPath, 'AGENTS.md'))).isSymbolicLink()).toBe(true);
    expect(await readlink(join(repositoryPath, 'AGENTS.md'))).toBe('config/agent-notes.md');
    expect(await readIndexEntries(repositoryPath, { paths: ['AGENTS.md'] })).toMatchObject([
      { mode: '120000', stage: 0, path: 'AGENTS.md' },
    ]);
    const scripts = join(repositoryPath, '.agents/skills/moldea/scripts');
    const run = (filename: string, args: string[]) => {
      const result = spawnSync(process.execPath, [join(scripts, filename), ...args], {
        encoding: 'utf8',
        timeout: 10_000,
        maxBuffer: 65536,
      });
      expect(result.status, result.stderr || result.stdout).toBe(0);
      return result.stdout;
    };
    const runManagedAgents = (args: string[]) =>
      run('managed-agents.mjs', ['--repository', repositoryPath, ...args]);
    const validate = () =>
      ValidationSchema.parse(
        JSON.parse(
          run('moldea-cli/moldea.mjs', [
            'validate',
            '--repository',
            repositoryPath,
            '--json',
            '--max-output-bytes',
            '65536',
          ]),
        ),
      );
    const stale = validate();
    expect(stale.result.warningCount).toBe(1);
    expect(stale.result.acceptedWarningCount).toBe(0);
    expect(stale.result.page.records).toContainEqual(
      expect.objectContaining({ code: 'MOLDEA_INTEGRATION_BLOCK_STALE', subject: '/AGENTS.md' }),
    );
    const printed = runManagedAgents(['--print']);
    const template = (
      await readFile(
        join(repositoryPath, '.agents/skills/moldea/assets/managed-agents-block.md'),
        'utf8',
      )
    ).replaceAll('{{skill-path}}', '.agents/skills/moldea');
    expect(printed).toBe(template);
    expect(printed).not.toBe(mismatched);
    expect(before.toString('utf8')).toContain('AGENTS.md and config/agent-notes.md are protected.');
    expect(validate().result.warningCount).toBe(1);
    expect(await readFile(target)).toStrictEqual(before);
    expect(await readlink(join(repositoryPath, 'AGENTS.md'))).toBe('config/agent-notes.md');
    expect(await readFile(join(repositoryPath, '.gitignore'))).toStrictEqual(ignoreBefore);
    expect(await readFile(join(repositoryPath, 'moldea/moldea.yaml'))).toStrictEqual(
      manifestBefore,
    );
  } finally {
    vi.unstubAllEnvs();
    await rm(root, { force: true, recursive: true });
  }
});

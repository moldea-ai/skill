import { unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { ensureDirectory, resolveContainedPath } from '../../../filesystem/index.ts';
import type { ISemanticCaseSetup } from '../../cases/index.ts';
import { createSemanticCaseSetup } from '../index.ts';

import { architectureGuide, ONBOARDING_FILES } from './fixtures.ts';

/**
 * Prepares the confirmation stage with real local model calls and existing document authorities.
 * @returns The case setup callback, including the shared tooling mounts and baseline hook.
 */
export const createInitializationOnboardingSetup =
  (options: { includeSeparationReason: boolean }): ISemanticCaseSetup =>
  async (context) => {
    const result = await createSemanticCaseSetup('explicit-initialization')(context);
    const files: Record<string, string> = {
      ...ONBOARDING_FILES,
      'docs/architecture.md': architectureGuide(options.includeSeparationReason),
    };
    for (const [relativePath, content] of Object.entries(files)) {
      const filePath = resolveContainedPath(context.repositoryPath, relativePath);
      await ensureDirectory(path.dirname(filePath));
      await writeFile(filePath, content, 'utf8');
    }
    await unlink(path.join(context.repositoryPath, 'src/service-status.js'));
    return result;
  };

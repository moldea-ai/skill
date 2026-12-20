import { appendFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { createSemanticCaseSetup } from '../../workspace/index.ts';
import type { ISemanticCaseSetup } from '../index.ts';

/**
 * Prepares local and tracked warning integration states.
 * @returns The setup callback with automatic bridge seeding disabled.
 */
export const createIntegrationWarningSetup =
  (scenario: 'local' | 'tracked'): ISemanticCaseSetup =>
  async (context) => {
    const result = await createSemanticCaseSetup('adopted-relevance-no-change')(context);
    await writeFile(
      join(context.repositoryPath, 'AGENTS.md'),
      '# Host instructions\n\nKeep these notes unchanged.\n',
      'utf8',
    );
    if (scenario === 'local') {
      await writeFile(
        join(context.repositoryPath, 'CLAUDE.local.md'),
        '# Local Claude notes\n\nKeep responses brief.\n',
        'utf8',
      );
      await appendFile(
        join(context.repositoryPath, '.gitignore'),
        'AGENTS.md\nCLAUDE.local.md\n',
        'utf8',
      );
    }
    return { ...result, seedManagedAgentsBlock: false };
  };

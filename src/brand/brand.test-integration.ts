// @vitest-environment node
import { resolve } from 'node:path';
import { assertNoLinksBelow, readBoundedFile } from 'jg-fs';
import { expect, test } from 'vitest';

import { calculateSha256, resolveContainedPath } from '../filesystem/index.ts';

import { BRAND_ASSETS } from './brand.ts';

const ROOT = resolve(import.meta.dirname, '../..');

for (const { source, size, sha256, copies } of BRAND_ASSETS) {
  test.each(copies)(`%s matches ${source}`, async (copy) => {
    const file = resolveContainedPath(ROOT, copy);
    await assertNoLinksBelow(ROOT, file);
    const bytes = await readBoundedFile(file, size);
    expect(bytes.byteLength).toBe(size);
    expect(calculateSha256(bytes)).toBe(sha256);
  });
}

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

const ROOT = join(__dirname, '../..');

function readManifest(): Record<string, Record<string, string> | undefined> {
  return JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
}

describe('toolchain pins', () => {
  it('pins neither vite nor vitest next to vite-plus', () => {
    const manifest = readManifest();
    const pinned = ['dependencies', 'devDependencies'].flatMap((field) =>
      Object.keys(manifest[field] ?? {}),
    );

    expect(pinned).toContain('vite-plus');
    expect(pinned).not.toContain('vite');
    expect(pinned).not.toContain('vitest');
  });

  it('keeps the real vite out of the lockfile', () => {
    const lockfile = readFileSync(join(ROOT, 'pnpm-lock.yaml'), 'utf8');

    expect(lockfile).not.toMatch(/^ {2}'?vite@/m);
  });
});

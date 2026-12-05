import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { entriesOf } from '../packages/cli/src/source-code/entries.js';

const packages = fileURLToPath(new URL('../packages', import.meta.url));
const styled = readdirSync(packages).filter(name => {
  const root = join(packages, name, 'src');
  if (!existsSync(root)) return false;
  return readdirSync(root, { recursive: true }).some(file => {
    const path = String(file);
    return (
      path.endsWith('.css') ||
      (path.endsWith('.vue') && /<style\b/.test(readFileSync(join(root, path), 'utf8')))
    );
  });
});

describe('published component stylesheets', () => {
  it.each(styled)('%s exposes styles for installed and released source consumers', name => {
    const root = join(packages, name);
    const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    expect(manifest.exports['./style.css']).toBe('./dist/style.css');
    expect(manifest.sideEffects).toContain('**/*.css');
    const entry = entriesOf(manifest).find(item => item.specifier.endsWith('/style.css'));
    expect(entry?.file).toBe('src/styles/style.css');
    expect(existsSync(join(root, entry?.file ?? 'missing'))).toBe(true);
  });
});

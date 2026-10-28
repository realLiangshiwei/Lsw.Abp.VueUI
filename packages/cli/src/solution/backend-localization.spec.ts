import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Rollback } from '../system/rollback.js';
import { configureBackendLocalizations } from './backend-localization.js';
import { readSolution, type Solution } from './locate.js';
import { writeSolutionFixture } from './solution-fixture.js';

let root: string;
let solution: Solution;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'abpvue-localization-'));
  await writeSolutionFixture(root);
  solution = await readSolution(root);
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('backend UI localizations', () => {
  it('adds Chat texts to the application resource without replacing custom translations', async () => {
    const file = join(root, 'src/Acme.BookStore.Domain.Shared/Localization/BookStore/en.json');
    await writeFile(
      file,
      JSON.stringify({ culture: 'en', texts: { Welcome: 'Hello', 'ChatUi:Draft': 'Unsent' } }),
    );
    const options = { solution, appUrl: 'http://localhost:4200', modules: ['chat'] };
    await configureBackendLocalizations(options);
    const resource = JSON.parse(await readFile(file, 'utf8'));
    expect(resource.texts).toMatchObject({
      Welcome: 'Hello',
      'ChatUi:Draft': 'Unsent',
      'ChatUi:NewChat': 'New chat',
    });
    expect(await configureBackendLocalizations(options)).toEqual([]);
  });

  it('previews resources and rolls back both changed and newly created language files', async () => {
    const file = join(root, 'src/Acme.BookStore.Domain.Shared/Localization/BookStore/en.json');
    const original = await readFile(file, 'utf8');
    const options = { solution, appUrl: 'http://localhost:4200', modules: ['chat'] };
    expect(
      (await configureBackendLocalizations({ ...options, dryRun: true })).length,
    ).toBeGreaterThan(0);
    expect(await readFile(file, 'utf8')).toBe(original);
    const rollback = new Rollback();
    await configureBackendLocalizations({ ...options, rollback });
    await rollback.run();
    expect(await readFile(file, 'utf8')).toBe(original);
    await expect(
      readFile(join(root, 'src/Acme.BookStore.Domain.Shared/Localization/BookStore/ar.json')),
    ).rejects.toThrow();
  });

  it('leaves resources alone when Chat was not selected', async () => {
    expect(
      await configureBackendLocalizations({ solution, appUrl: 'http://localhost:4200' }),
    ).toEqual([]);
  });

  it('preserves the PascalCase shape of official backend localization files', async () => {
    const file = join(root, 'src/Acme.BookStore.Domain.Shared/Localization/BookStore/en.json');
    await writeFile(file, JSON.stringify({ Culture: 'en', Texts: { Welcome: 'Hello' } }));
    await configureBackendLocalizations({
      solution,
      appUrl: 'http://localhost:4200',
      modules: ['chat'],
    });
    const resource = JSON.parse(await readFile(file, 'utf8'));
    expect(resource.Texts['ChatUi:NewChat']).toBe('New chat');
    expect(resource.texts).toBeUndefined();
  });
});

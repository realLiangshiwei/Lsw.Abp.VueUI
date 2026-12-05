import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CliError } from '../errors.js';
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

  it('leaves resources alone when no module with application texts was selected', async () => {
    expect(
      await configureBackendLocalizations({ solution, appUrl: 'http://localhost:4200' }),
    ).toEqual([]);
  });

  it('installs selected modules together and preserves application overrides on repeated runs', async () => {
    const file = join(root, 'src/Acme.BookStore.Domain.Shared/Localization/BookStore/en.json');
    await writeFile(
      file,
      JSON.stringify({ culture: 'en', texts: { 'FileManagementUi:GridView': 'Tiles' } }),
    );
    const options = {
      solution,
      appUrl: 'http://localhost:4200',
      modules: ['chat', 'file-management'],
    };
    const edits = await configureBackendLocalizations(options);
    const resource = JSON.parse(await readFile(file, 'utf8'));
    expect(resource.texts).toMatchObject({
      'ChatUi:NewChat': 'New chat',
      'FileManagementUi:GridView': 'Tiles',
      'FileManagementUi:ListView': 'List view',
    });
    expect(
      edits.some(
        edit => edit.file.endsWith('/en.json') && edit.key === 'texts:FileManagementUi:GridView',
      ),
    ).toBe(false);
    expect(await configureBackendLocalizations(options)).toEqual([]);
  });

  it('does not install Chat texts when only File Management is selected', async () => {
    const file = join(root, 'src/Acme.BookStore.Domain.Shared/Localization/BookStore/zh-Hans.json');
    await configureBackendLocalizations({
      solution,
      appUrl: 'http://localhost:4200',
      modules: ['file-management'],
    });
    const resource = JSON.parse(await readFile(file, 'utf8'));
    expect(resource.texts['FileManagementUi:GridView']).toBeTruthy();
    expect(resource.texts['ChatUi:NewChat']).toBeUndefined();
  });

  it('follows localization declarations in a custom application template', async () => {
    const template = join(root, 'frontend-template');
    await mkdir(join(template, 'resources'), { recursive: true });
    await writeFile(
      join(template, 'template.json'),
      JSON.stringify({ blocks: { crm: { kind: 'module', localization: 'resources' } } }),
    );
    await writeFile(
      join(template, 'resources/en.json'),
      JSON.stringify({ culture: 'en', texts: { 'CrmUi:Inbox': 'Inbox' } }),
    );
    await configureBackendLocalizations({
      solution,
      appUrl: 'http://localhost:4200',
      modules: ['crm'],
      template,
    });
    const file = join(root, 'src/Acme.BookStore.Domain.Shared/Localization/BookStore/en.json');
    expect(JSON.parse(await readFile(file, 'utf8')).texts).toEqual({
      Welcome: 'Welcome',
      'CrmUi:Inbox': 'Inbox',
    });
  });

  it.each([
    { culture: '../../outside', texts: { Label: 'Label' } },
    { culture: 'en', texts: { Label: 42 } },
  ])('rejects invalid template resources before editing backend texts: %j', async resource => {
    const template = join(root, 'frontend-template');
    await mkdir(join(template, 'resources'), { recursive: true });
    await writeFile(
      join(template, 'template.json'),
      JSON.stringify({ blocks: { crm: { kind: 'module', localization: 'resources' } } }),
    );
    await writeFile(join(template, 'resources/en.json'), JSON.stringify(resource));
    const file = join(root, 'src/Acme.BookStore.Domain.Shared/Localization/BookStore/en.json');
    const before = await readFile(file, 'utf8');
    await expect(
      configureBackendLocalizations({
        solution,
        appUrl: 'http://localhost:4200',
        modules: ['crm'],
        template,
      }),
    ).rejects.toThrow(CliError);
    expect(await readFile(file, 'utf8')).toBe(before);
  });

  it('preserves backend comments, custom translations and line endings', async () => {
    const file = join(root, 'src/Acme.BookStore.Domain.Shared/Localization/BookStore/en.json');
    await writeFile(
      file,
      '{\r\n\t// Application override\r\n\t"Culture": "en",\r\n\t"Texts": { "ChatUi:Draft": "Unsent" }\r\n}\r\n',
    );
    const options = { solution, appUrl: 'http://localhost:4200', modules: ['chat'] };
    await configureBackendLocalizations(options);
    const after = await readFile(file, 'utf8');
    expect(after).toContain('// Application override');
    expect(after).toContain('"ChatUi:Draft": "Unsent"');
    expect(after).toContain('"ChatUi:NewChat": "New chat"');
    expect(after.replaceAll('\r\n', '')).not.toContain('\n');
    expect(await configureBackendLocalizations(options)).toEqual([]);
  });

  it('previews and backs up a culture once when several selected modules add texts', async () => {
    const previews: string[] = [];
    await configureBackendLocalizations({
      solution,
      appUrl: 'http://localhost:4200',
      modules: ['chat', 'file-management', 'cms-kit-pro'],
      backup: true,
      preview: (file, _before, after) => {
        previews.push(file);
        const texts = JSON.parse(after).texts;
        expect(texts['ChatUi:NewChat']).toBeTruthy();
        expect(texts['FileManagementUi:GridView']).toBeTruthy();
        expect(texts['CmsKitProUi:Code']).toBeTruthy();
      },
    });
    expect(previews).toHaveLength(4);
    expect(new Set(previews).size).toBe(4);
    const directory = join(root, 'src/Acme.BookStore.Domain.Shared/Localization/BookStore');
    expect((await readdir(directory)).filter(name => name.endsWith('.bak'))).toHaveLength(1);
  });

  it('adds no UI texts for an explicitly selected OSS module combination', async () => {
    expect(
      await configureBackendLocalizations({
        solution,
        appUrl: 'http://localhost:4200',
        modules: [
          'account',
          'identity',
          'tenant-management',
          'setting-management',
          'feature-management',
        ],
      }),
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

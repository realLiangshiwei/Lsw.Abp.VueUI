import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { applyEdits, modify, parse, type ParseError } from 'jsonc-parser';
import { CliError } from '../errors.js';
import { templateRoot } from '../template/paths.js';
import type { BackendEdit, ConfigureOptions } from './backend-config.js';

export async function configureBackendLocalizations(
  options: ConfigureOptions,
): Promise<BackendEdit[]> {
  const modules = ['chat', 'file-management', 'cms-kit-pro'].filter(name =>
    options.modules?.includes(name),
  );
  if (!modules.length) return [];
  const project = options.solution.projects['Domain.Shared'];
  if (!project) throw new CliError('UI texts need the backend Domain.Shared localization project.');
  const edits: BackendEdit[] = [];

  for (const module of modules) {
    const source = join(templateRoot('localization'), module);
    for (const name of (await readdir(source)).filter(name => name.endsWith('.json')).sort()) {
      const resource = JSON.parse(await readFile(join(source, name), 'utf8')) as {
        culture: string;
        texts: Record<string, string>;
      };
      const file = join(project, 'Localization', options.solution.appName, name);
      const before = await readFile(file, 'utf8').catch((error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOENT') return '';
        throw error;
      });
      const errors: ParseError[] = [];
      const existing = before ? (parse(before, errors) as Record<string, unknown>) : {};
      if (errors.length || !existing || typeof existing !== 'object' || Array.isArray(existing)) {
        throw new CliError(`Cannot add UI texts to the invalid localization file ${file}.`);
      }
      const textKey = Object.hasOwn(existing, 'Texts') ? 'Texts' : 'texts';
      const texts = existing[textKey];
      if (texts !== undefined && (!texts || typeof texts !== 'object' || Array.isArray(texts))) {
        throw new CliError(`Cannot add UI texts: ${file} has an invalid texts object.`);
      }
      let after =
        before || `${JSON.stringify({ culture: resource.culture, texts: {} }, null, 2)}\n`;
      const indent = /\n([ \t]+)"/.exec(before)?.[1] ?? '  ';
      const formattingOptions = {
        insertSpaces: !indent.startsWith('\t'),
        tabSize: indent.length,
        eol: before.includes('\r\n') ? '\r\n' : '\n',
      };
      for (const [key, value] of Object.entries(resource.texts)) {
        if (Object.hasOwn(texts ?? {}, key)) continue;
        after = applyEdits(after, modify(after, [textKey, key], value, { formattingOptions }));
        edits.push({ file: relative(options.solution.root, file), key: `texts:${key}`, to: value });
      }
      if (after === before) continue;
      options.preview?.(relative(options.solution.root, file), before, after);
      if (options.dryRun) continue;
      if (options.backup && before) await copyFile(file, `${file}.${Date.now()}.bak`);
      options.rollback?.add(`restore ${relative(options.solution.root, file)}`, () =>
        before ? writeFile(file, before, 'utf8') : rm(file, { force: true }),
      );
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, after, 'utf8');
    }
  }
  return edits;
}

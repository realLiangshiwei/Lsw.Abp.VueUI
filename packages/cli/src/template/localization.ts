import { readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { CliError } from '../errors.js';
import type { TemplateManifest } from './manifest.js';

export const BACKEND_LOCALIZATION_DIRECTORY = '.abpvue/backend-localization';

interface TemplateLocalization {
  culture: string;
  texts: Record<string, string>;
}

export async function readTemplateLocalizations(
  source: string,
  manifest: TemplateManifest,
  blocks: readonly string[],
): Promise<TemplateLocalization[]> {
  const resources = new Map<string, TemplateLocalization>();

  for (const name of new Set(blocks)) {
    const path = manifest.blocks[name]?.localization;
    if (!path) continue;
    const directory = resolve(source, path);
    const files = await readdir(directory).catch((error: unknown) => {
      throw new CliError(
        `Cannot read backend texts at ${directory}. Check ${name}'s localization directory in template.json.`,
        { cause: error },
      );
    });
    for (const file of files.filter(file => file.endsWith('.json')).sort()) {
      const content = await readFile(join(directory, file), 'utf8');
      let resource: Partial<TemplateLocalization>;
      try {
        resource = JSON.parse(content) as Partial<TemplateLocalization>;
      } catch (error) {
        throw new CliError(`Invalid JSON in backend localization ${join(directory, file)}.`, {
          cause: error,
        });
      }
      if (
        !resource ||
        typeof resource.culture !== 'string' ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(resource.culture) ||
        !resource.texts ||
        typeof resource.texts !== 'object' ||
        Array.isArray(resource.texts) ||
        Object.values(resource.texts).some(text => typeof text !== 'string')
      ) {
        throw new CliError(
          `Invalid backend localization in ${join(directory, file)}. Expected a culture name and a texts object containing strings.`,
        );
      }
      const previous = resources.get(resource.culture);
      for (const [key, text] of Object.entries(resource.texts)) {
        if (previous && Object.hasOwn(previous.texts, key) && previous.texts[key] !== text) {
          throw new CliError(`Conflicting backend text "${key}" for ${resource.culture}.`);
        }
      }
      resources.set(resource.culture, {
        culture: resource.culture,
        texts: { ...previous?.texts, ...resource.texts },
      });
    }
  }
  return [...resources.values()].sort((left, right) => left.culture.localeCompare(right.culture));
}

export function backendLocalizationFiles(
  resources: readonly TemplateLocalization[],
  appName: string,
): Record<string, string> {
  if (!resources.length) return {};
  return {
    [`${BACKEND_LOCALIZATION_DIRECTORY}/README.md`]: `# Backend application texts

These JSON files contain only the extra UI texts required by the selected modules.

Merge each file's texts into the matching culture file in the backend's default
application localization resource, normally Domain.Shared/Localization/${appName}/.
Keep existing translations and other application texts. Preserve the backend file's
texts or Texts casing. Create missing culture files with the culture and texts fields.
If the backend uses another default resource or directory, use that resource instead.

Rebuild and restart the backend, then verify the texts through
/api/abp/application-localization?cultureName=en&onlyDynamics=false.
The resource name comes from localization.defaultResourceName in application configuration.
Adding a culture file does not enable that language in the backend's language list.

These files are backend inputs. Keep them outside src/ and public/.
`,
    ...Object.fromEntries(
      resources.map(resource => [
        `${BACKEND_LOCALIZATION_DIRECTORY}/${resource.culture}.json`,
        `${JSON.stringify(resource, null, 2)}\n`,
      ]),
    ),
  };
}

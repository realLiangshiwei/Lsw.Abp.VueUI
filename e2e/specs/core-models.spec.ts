import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  ApiDefinitionError,
  generateProxy,
  readApiDefinition,
  type ApiDefinition,
} from '@lsw-abpvue/cli';
import { describe, expect, it } from 'vitest';

const BACKEND = process.env.ABP_BACKEND_URL ?? 'https://localhost:44384';
const FIXTURE = resolve(import.meta.dirname, '../fixtures/api-definition.json');
const CORE_PROXY = resolve(import.meta.dirname, '../../packages/core/src/proxy');

async function bookStoreDefinition(): Promise<ApiDefinition> {
  const strictTls = process.env.NODE_TLS_REJECT_UNAUTHORIZED;
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

  try {
    return await readApiDefinition({ url: BACKEND });
  } catch (error) {
    if (!(error instanceof ApiDefinitionError) || !error.cause) throw error;
    console.info(`[core] No ABP backend at ${BACKEND}. Using the captured API definition.`);
    return readApiDefinition({ file: FIXTURE });
  } finally {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = strictTls ?? '1';
  }
}

interface Property {
  optional: boolean;
  type: string;
}

/** The body of a brace that has just been opened, nesting included. */
function bodyAt(source: string, start: number): string {
  let depth = 1;

  for (let index = start; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1;
    else if (source[index] === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(start, index);
    }
  }

  return source.slice(start);
}

/**
 * The interfaces of one TypeScript file, by name, each with its properties. A parser
 * rather than a type-level check because a type cannot be reflected at runtime, and both
 * sides here are files this repository writes.
 */
function interfacesIn(source: string): Map<string, Map<string, Property>> {
  const interfaces = new Map<string, Map<string, Property>>();

  for (const match of source.matchAll(/export interface (\w+)[^{]*\{/g)) {
    const properties = new Map<string, Property>();

    for (const line of bodyAt(source, match.index + match[0].length).split('\n')) {
      const property = /^\s*'?([A-Za-z_][\w]*)'?(\??):\s*(.+);$/.exec(line);
      if (property) {
        properties.set(property[1] as string, {
          optional: property[2] === '?',
          type: (property[3] as string).trim(),
        });
      }
    }

    interfaces.set(match[1] as string, properties);
  }

  return interfaces;
}

function generatedFrom(definition: ApiDefinition): Map<string, Map<string, Property>> {
  return interfacesIn(
    generateProxy({ definition, modules: ['abp'], validators: false, policyNames: false })
      .files.filter(file => file.path.endsWith('models.ts'))
      .map(file => file.content)
      .join('\n'),
  );
}

const manifest = JSON.parse(await readFile(resolve(CORE_PROXY, 'generate-proxy.json'), 'utf8')) as {
  generated: string[];
};
const shipped = interfacesIn(
  (
    await Promise.all(
      manifest.generated
        .filter(path => path.endsWith('models.ts') && !path.startsWith('http/modeling/'))
        .map(path => readFile(resolve(CORE_PROXY, path), 'utf8')),
    )
  ).join('\n'),
);
const generated = generatedFrom(await bookStoreDefinition());

describe('the generated configuration and tenant DTOs', () => {
  const shared = [...shipped.keys()].filter(name => generated.has(name));

  it('covers the same types the generator produces for the abp module', () => {
    expect(shared.length).toBeGreaterThan(30);
  });

  it.each(shared)('%s requires no property the backend does not have', name => {
    const ours = shipped.get(name) as Map<string, Property>;
    const theirs = generated.get(name) as Map<string, Property>;

    expect([...ours].filter(([property, info]) => !info.optional && !theirs.has(property))).toEqual(
      [],
    );
  });

  it.each(shared)('%s declares every property the backend has', name => {
    const ours = shipped.get(name) as Map<string, Property>;
    const theirs = generated.get(name) as Map<string, Property>;

    expect([...theirs.keys()].filter(property => !ours.has(property))).toEqual([]);
  });

  it.each(shared)('%s admits null wherever the backend says the value may be null', name => {
    const ours = shipped.get(name) as Map<string, Property>;
    const theirs = generated.get(name) as Map<string, Property>;

    const missing = [...theirs]
      .filter(([property, { type }]) => {
        const mine = ours.get(property);
        // `unknown` already covers null, and saying `unknown | null` says nothing more.
        return (
          type.includes('| null') &&
          mine !== undefined &&
          !mine.type.includes('| null') &&
          mine.type !== 'unknown'
        );
      })
      .map(([property]) => property);

    expect(missing).toEqual([]);
  });
});

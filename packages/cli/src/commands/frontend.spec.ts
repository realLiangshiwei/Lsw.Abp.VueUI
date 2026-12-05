import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import configuration from '../../../../e2e/fixtures/application-configuration.json';
import definition from '../../../../e2e/fixtures/api-definition.json';
import { readProxyConfig } from '../config/proxy-config.js';
import { reachBackend } from '../diagnostics/backend.js';
import { generateProxy, installDependencies } from './frontend.js';

const roots: string[] = [];
const servers: Server[] = [];
const strictTls = process.env.NODE_TLS_REJECT_UNAUTHORIZED;

afterEach(async () => {
  vi.unstubAllEnvs();
  if (strictTls === undefined) delete process.env.NODE_TLS_REJECT_UNAUTHORIZED;
  else process.env.NODE_TLS_REJECT_UNAUTHORIZED = strictTls;
  await Promise.all(
    servers.splice(0).map(server => new Promise<void>(resolve => server.close(() => resolve()))),
  );
  await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true })));
});

it('updates the generated lockfile when source release adds dependencies in CI', async () => {
  vi.stubEnv('CI', '1');
  const options = await frontend('https://localhost:44384');
  const dependency = join(options.frontend, 'local-dependency');
  const initial = join(options.frontend, 'local-initial');
  await mkdir(dependency);
  await mkdir(initial);
  await writeFile(
    join(dependency, 'package.json'),
    JSON.stringify({ name: '@acme/source-dependency', version: '1.0.0' }),
  );
  await writeFile(
    join(initial, 'package.json'),
    JSON.stringify({ name: '@acme/source-initial', version: '1.0.0' }),
  );
  const manifest = join(options.frontend, 'package.json');
  const dependencies = { '@acme/source-initial': 'file:./local-initial' };
  await writeFile(manifest, JSON.stringify({ private: true, dependencies }));
  await installDependencies(options);
  await writeFile(
    manifest,
    JSON.stringify({
      private: true,
      dependencies: { ...dependencies, '@acme/source-dependency': 'file:./local-dependency' },
    }),
  );

  await installDependencies(options);

  await expect(
    stat(join(options.frontend, 'node_modules/@acme/source-dependency/package.json')),
  ).resolves.toBeDefined();
  expect(await readFile(join(options.frontend, 'pnpm-lock.yaml'), 'utf8')).toContain(
    '@acme/source-dependency',
  );
  expect(options.notes.join('\n')).not.toContain('exited with');
}, 30_000);

async function capturedBackend(body: unknown = definition): Promise<string> {
  const server = createServer((request, response) => {
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify(request.url?.includes('api-definition') ? body : configuration));
  });
  servers.push(server);
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function frontend(apiUrl: string) {
  const root = await mkdtemp(join(tmpdir(), 'abpvue-frontend-proxy-'));
  roots.push(root);
  return { frontend: root, apiUrl, packageManager: 'pnpm', notes: [] as string[] };
}

it('a new frontend generates its application proxy and uses packaged module clients', async () => {
  let url = process.env.ABP_BACKEND_URL ?? 'https://localhost:44384';
  if (!(await reachBackend(url)).reachable) {
    console.info(`[frontend] No ABP backend at ${url}; using the captured definition.`);
    url = await capturedBackend();
  }
  const options = await frontend(url);

  await generateProxy(options);

  const proxy = await readProxyConfig(join(options.frontend, 'src/proxy'));
  expect(Object.keys(proxy.modules)).toEqual(['app']);
  expect(proxy.generated.some(path => path.includes('book.service.ts'))).toBe(true);
  expect(proxy.generated).not.toContain('volo/abp/identity/identity-user.service.ts');
});

it('a backend without application services leaves the new frontend usable', async () => {
  const modules = Object.fromEntries(
    Object.entries(definition.modules).filter(([name]) => name !== 'app'),
  );
  const options = await frontend(await capturedBackend({ ...definition, modules }));

  await generateProxy(options);

  expect((await readProxyConfig(join(options.frontend, 'src/proxy'))).generated).toEqual([]);
  expect(options.notes.join('\n')).toContain('no app module');
});

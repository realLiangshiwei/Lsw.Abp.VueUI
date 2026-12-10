import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { createFrameworkSidebar } from '../docs/.vitepress/sidebar';
import reference from '../docs/.vitepress/reference.json';
import { darkMediaSource } from '../docs/.vitepress/theme/docs-media';
import { ABP_COMPONENT_KEYS } from '@lsw-abpvue/theme-shared';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(root, 'docs');

/** Documentation pages and examples, excluding dependencies and generated site files. */
function* pages(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.vitepress' || entry.name === 'node_modules') continue;

    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* pages(path);
    else if (/\.(md|ts|vue)$/.test(entry.name)) yield path;
  }
}

interface Usage {
  package: string;
  names: string[];
  file: string;
}

const IMPORT = /^import\s+(type\s+)?\{([^}]+)\}\s+from\s+'(@lsw-abpvue\/[^']+)';?$/gm;

/**
 * The value imports a page's examples make from this project's packages. Type-only
 * imports are left out: they are gone at runtime, and this checks against what a package
 * actually exports.
 */
function usagesIn(file: string): Usage[] {
  const body = readFileSync(file, 'utf8');

  return [...body.matchAll(IMPORT)]
    .filter(match => !match[1])
    .map(match => ({
      package: match[3] as string,
      names: (match[2] as string)
        .split(',')
        .map(
          name =>
            name
              .trim()
              .split(/\s+as\s+/)[0]
              ?.trim() ?? '',
        )
        // A `type X` inside a value import is still a type.
        .filter(name => name && !name.startsWith('type ')),
      file: relative(root, file),
    }));
}

const usages = [...pages(docs)].flatMap(usagesIn);
const markdown = [...pages(docs)].filter(file => file.endsWith('.md'));
const englishPages = markdown.filter(
  file => !relative(docs, file).startsWith('zh/') && file !== join(docs, 'CHANGELOG.md'),
);
const FENCE = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm;

function codeBlocks(body: string): string[] {
  return [...body.matchAll(FENCE)].map(match => match[0]);
}

describe('the documentation site', () => {
  it('has examples to check', () => {
    expect(usages.length).toBeGreaterThan(5);
  });

  it('imports only what the packages export', async () => {
    const missing: string[] = [];

    for (const usage of usages) {
      const module = (await import(usage.package)) as Record<string, unknown>;

      for (const name of usage.names) {
        if (!(name in module)) missing.push(`${usage.package}.${name} (${usage.file})`);
      }
    }

    // A documented API that is not exported is a promise the code does not keep, and
    // the design documents call the docs a contract.
    expect([...new Set(missing)]).toEqual([]);
  }, 20_000);

  it('provides both languages for every documentation page', () => {
    const missing = markdown
      .filter(
        file => !relative(docs, file).startsWith('zh/') && file !== join(docs, 'CHANGELOG.md'),
      )
      .filter(file => !existsSync(join(docs, 'zh', relative(docs, file))));

    expect(missing.map(file => relative(docs, file))).toEqual([]);
  });

  it('embeds existing complete examples', () => {
    const missing: string[] = [];
    const included = new Set<string>();
    for (const file of markdown) {
      for (const match of readFileSync(file, 'utf8').matchAll(/^<<<\s+([^\s#]+)/gm)) {
        const example = resolve(dirname(file), match[1] as string);
        included.add(example);
        if (!existsSync(example)) missing.push(relative(docs, example));
      }
    }

    expect(missing).toEqual([]);
    expect(included.size).toBeGreaterThanOrEqual(5);
  });

  it('keeps authored component guides separate from generated contracts', () => {
    const componentPages = markdown.filter(
      file => /\/components\/[^/]+\.md$/.test(file) && !file.endsWith('/index.md'),
    );
    expect(componentPages).toHaveLength(reference.components.length * 2);
    const documented = new Set(reference.components.map(component => component.name));
    expect(ABP_COMPONENT_KEYS.filter(key => !documented.has(key))).toEqual([]);
    for (const file of componentPages) {
      const body = readFileSync(file, 'utf8');
      const authored = body.split('<!-- component-contract:start -->')[0] ?? '';
      expect(authored, relative(docs, file)).toContain('<<< ');
      expect(body, relative(docs, file)).toContain('<!-- component-contract:end -->');
      expect(authored, relative(docs, file)).toMatch(/^## /m);
    }
  });

  it('uses the same included examples in both languages', () => {
    const includes = (file: string): string[] =>
      [...readFileSync(file, 'utf8').matchAll(/^<<<\s+([^\s#]+)/gm)].map(match =>
        resolve(dirname(file), match[1] as string),
      );
    for (const file of markdown.filter(
      file => !relative(docs, file).startsWith('zh/') && file !== join(docs, 'CHANGELOG.md'),
    )) {
      expect(includes(join(docs, 'zh', relative(docs, file))), relative(docs, file)).toEqual(
        includes(file),
      );
    }
  });

  it('keeps translated sections and inline examples aligned with English', () => {
    for (const file of englishPages) {
      const english = readFileSync(file, 'utf8');
      const chinese = readFileSync(join(docs, 'zh', relative(docs, file)), 'utf8');
      const headings = (body: string): number[] =>
        [...body.replace(FENCE, '').matchAll(/^(#{1,6}) /gm)].map(
          match => (match[1] as string).length,
        );
      expect(headings(chinese), relative(docs, file)).toEqual(headings(english));
      expect(codeBlocks(chinese), relative(docs, file)).toEqual(codeBlocks(english));
    }
  });

  it('keeps every canonical guide in one translated sidebar', () => {
    const english = createFrameworkSidebar('en');
    const chinese = createFrameworkSidebar('zh');
    const links = (items: ReturnType<typeof createFrameworkSidebar>): string[] =>
      items.flatMap(item => [...(item.link ? [item.link] : []), ...links(item.items ?? [])]);
    expect(english.map(item => item.text)).toEqual([
      'Get Started',
      'Tutorials',
      'Tools',
      'Framework',
      'Application Modules',
      'Customization',
      'Components',
      'Testing and Deployment',
      'Release Information',
    ]);
    const paths = links(english);
    expect(new Set(paths).size).toBe(paths.length);
    expect(links(chinese).map(path => path.replace(/^\/zh\//, '/'))).toEqual(paths);
    const files = paths.map(path => (path.endsWith('/') ? `${path}index.md` : `${path}.md`));
    for (const file of files) expect(existsSync(join(docs, file)), file).toBe(true);
    const canonical = englishPages
      .map(file => '/' + relative(docs, file))
      .filter(file => file !== '/index.md');
    expect(canonical.filter(file => !files.includes(file))).toEqual([]);
    const config = readFileSync(join(docs, '.vitepress/config.ts'), 'utf8');
    expect(config).toContain('sidebar: createFrameworkSidebar(locale)');
    expect(config).not.toMatch(/\bnav\s*:/);
    const tools = english.find(item => item.text === 'Tools');
    expect(tools?.items).toEqual([{ text: 'CLI', link: '/cli/' }]);
  });

  it('publishes the current documentation without compatibility pages', () => {
    for (const prefix of ['', 'zh/']) {
      expect(readdirSync(join(docs, prefix, 'cli')).filter(file => file.endsWith('.md'))).toEqual([
        'index.md',
      ]);
      for (const slug of ['crud', 'extend-users', 'module', 'backend-examples']) {
        expect(existsSync(join(docs, prefix, 'tutorials', `${slug}.md`))).toBe(false);
      }
      for (const slug of [
        'account-pro',
        'identity-pro',
        'saas',
        'file-management',
        'cms-kit-pro',
      ]) {
        expect(existsSync(join(docs, prefix, 'modules', slug))).toBe(false);
      }
    }
    expect(existsSync(join(docs, '.vitepress/theme/CliRedirect.vue'))).toBe(false);
  });

  it('serves documentation screenshots and recordings in both themes', () => {
    const theme = join(docs, '.vitepress/theme');
    const components = readdirSync(theme)
      .filter(file => file.endsWith('.vue'))
      .map(file => readFileSync(join(theme, file), 'utf8'));
    const sources = [...components, ...markdown.map(file => readFileSync(file, 'utf8'))].join('\n');
    const assets = [...sources.matchAll(/\/(?:images|media)\/[\w./-]+\.(?:png|webm)/g)].map(
      match => match[0],
    );
    expect(new Set(assets).size).toBeGreaterThanOrEqual(6);
    for (const asset of new Set(assets)) {
      expect(existsSync(join(docs, 'public', asset)), asset).toBe(true);
      const dark = darkMediaSource(asset);
      expect(existsSync(join(docs, 'public', dark)), dark).toBe(true);
    }
    expect(sources).not.toMatch(/!\[[^\]]*\]\(\/images\//);
    expect(readFileSync(join(docs, '.vitepress/theme/DocsImage.vue'), 'utf8')).toContain(
      "loading: 'lazy'",
    );
    expect(readFileSync(join(docs, '.vitepress/theme/DocsClip.vue'), 'utf8')).toContain(
      "preload: 'none'",
    );
  });

  it('keeps the homepage focused on project capabilities', () => {
    const home = readFileSync(join(docs, '.vitepress/theme/DocsHome.vue'), 'utf8');
    const config = readFileSync(join(docs, '.vitepress/config.ts'), 'utf8');
    expect(home).toContain('Vue UI');
    expect(home).toContain('ABP Framework');
    expect(home).not.toContain('aria-roledescription');
    expect(home).not.toContain('setTimeout');
    expect(home.indexOf('<HomeAppPreview')).toBeLessThan(home.indexOf('scene="modules"'));
    expect(home.indexOf('scene="modules"')).toBeLessThan(home.indexOf('<HomeCliDemo'));
    expect(home.indexOf('<HomeCliDemo')).toBeLessThan(home.indexOf('<HomeThemeDemo'));
    expect(config).toContain("icon: 'github'");
    expect(home).not.toContain('docs-home__code');
    expect(home).not.toContain('docs-home__reading');
    for (const text of [
      '非官方社区项目',
      '与 Volosoft 无关',
      '本站随 main 分支维护',
      '从你正在解决的问题出发',
      'VueDemo 真实应用截图',
      'Unofficial community project',
      'Not affiliated with Volosoft',
    ]) {
      expect(home).not.toContain(text);
      expect(config).not.toContain(text);
    }
  });

  it('provides CLI installation commands at each project creation entry', () => {
    for (const locale of ['', 'zh/']) {
      const homepage = readFileSync(join(docs, locale, 'index.md'), 'utf8');
      expect(codeBlocks(homepage).join('\n')).toContain('npm install -g @lsw-abpvue/cli');
      for (const entry of ['guide/new-solution.md', 'tutorials/book-store/setup.md']) {
        const file = locale + entry;
        const body = readFileSync(join(docs, file), 'utf8');
        const blocks = codeBlocks(body).join('\n');
        const installation = blocks.indexOf('npm install -g @lsw-abpvue/cli');
        const creation = blocks.indexOf('abpv new Acme.');
        expect(installation, file).toBeGreaterThanOrEqual(0);
        expect(creation, file).toBeGreaterThan(installation);
      }
    }
  });

  it('links to existing public source files', () => {
    const missing: string[] = [];
    for (const file of markdown) {
      const links = readFileSync(file, 'utf8').matchAll(
        /https:\/\/github\.com\/realLiangshiwei\/Lsw\.Abp\.VueUI\/blob\/main\/([^\s)#]+)/g,
      );
      for (const link of links) {
        const source = decodeURIComponent(link[1] as string);
        if (!existsSync(join(root, source))) missing.push(`${source} (${relative(docs, file)})`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('keeps usage guides linked without a generated export section', () => {
    const config = ['config.ts', 'sidebar.ts']
      .map(file => readFileSync(join(docs, '.vitepress', file), 'utf8'))
      .join('\n');
    expect(config).not.toContain("prefix + 'api/'");
    expect(config).toContain('development/common-tasks');
    expect(config).toContain('customization/extension-behavior');
    const stale = markdown.filter(file =>
      /\]\(\/(?:zh\/)?(?:api|migration)\//.test(readFileSync(file, 'utf8')),
    );
    expect(stale.map(file => relative(docs, file))).toEqual([]);
  });
});

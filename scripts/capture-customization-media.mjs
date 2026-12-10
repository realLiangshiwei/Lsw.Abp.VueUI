import { chromium } from '@playwright/test';
import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const base = process.env.DOCS_BASE_URL ?? 'http://127.0.0.1:5180';
const viewport = { width: 960, height: 620 };
const imageDir = join(root, 'docs/public/images/customization');
const mediaDir = join(root, 'docs/public/media/customization');
const temporary = await mkdtemp(join(tmpdir(), 'abpvue-customization-media-'));
const execute = promisify(execFile);
const browser = await chromium.launch();
const contexts = new Set();

async function ffmpegPath() {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
  const cache =
    process.env.PLAYWRIGHT_BROWSERS_PATH ??
    join(
      homedir(),
      process.platform === 'darwin' ? 'Library/Caches/ms-playwright' : '.cache/ms-playwright',
    );
  const directory = (await readdir(cache))
    .filter(name => name.startsWith('ffmpeg-'))
    .sort()
    .at(-1);
  if (!directory)
    throw new Error('Install Playwright browsers or set FFMPEG_PATH to record videos.');
  return join(
    cache,
    directory,
    process.platform === 'darwin'
      ? 'ffmpeg-mac'
      : process.platform === 'win32'
        ? 'ffmpeg-win64.exe'
        : 'ffmpeg-linux',
  );
}

async function openDemo(mode, route, selector, record = false) {
  const context = await browser.newContext({
    viewport,
    colorScheme: mode,
    reducedMotion: 'reduce',
    ...(record ? { recordVideo: { dir: temporary, size: viewport } } : {}),
  });
  contexts.add(context);
  context.setDefaultTimeout(15_000);
  await context.addInitScript(
    theme => localStorage.setItem('vitepress-theme-appearance', theme),
    mode,
  );
  const started = Date.now();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
  await page.locator(selector).first().waitFor();
  await page.waitForFunction(theme => document.documentElement.dataset.bsTheme === theme, mode);
  await page
    .locator(selector)
    .first()
    .evaluate(element => {
      const demo = element.closest('.docs-demo');
      if (!demo) throw new Error('The example is not mounted in DocsDemo.');
      document.body.append(demo);
    });
  await page.addStyleTag({
    content: `#app { display: none; }
      .docs-demo { position: fixed; inset: 24px; margin: 0; z-index: 10; overflow: auto; }
      body { background: var(--vp-c-bg); }`,
  });
  await page.locator(`.docs-demo[data-bs-theme="${mode}"]`).waitFor();
  await page.evaluate(() => document.fonts.ready);
  return { page, context, errors, started };
}

function assertNoErrors(errors) {
  if (errors.length) throw new Error(errors.join('\n'));
}

async function close(context) {
  await context.close();
  contexts.delete(context);
}

async function saveClip(demo, name, trimStart) {
  assertNoErrors(demo.errors);
  const video = demo.page.video();
  if (!video) throw new Error(`Video recording was not enabled for ${name}.`);
  const duration = (Date.now() - demo.started) / 1000 - trimStart;
  await close(demo.context);
  await execute(await ffmpegPath(), [
    '-hide_banner',
    '-y',
    '-ss',
    String(trimStart),
    '-i',
    await video.path(),
    '-t',
    String(duration),
    '-an',
    '-c:v',
    'libvpx-vp9',
    '-deadline',
    'realtime',
    '-cpu-used',
    '5',
    '-b:v',
    '450k',
    join(mediaDir, `${name}.webm`),
  ]);
}

try {
  await Promise.all([mkdir(imageDir, { recursive: true }), mkdir(mediaDir, { recursive: true })]);
  for (const mode of ['light', 'dark']) {
    const suffix = mode === 'dark' ? '-dark' : '';
    const actions = await openDemo(
      mode,
      '/customization/entity-actions',
      '[data-demo="row-actions"] tbody tr',
    );
    const activeUser = actions.page.getByRole('row').filter({ hasText: 'alex' });
    await activeUser.locator('summary').click();
    await activeUser.getByRole('button', { name: 'Edit', exact: true }).waitFor();
    await actions.page.screenshot({ path: join(imageDir, `row-action${suffix}.png`) });
    assertNoErrors(actions.errors);
    await close(actions.context);

    const fields = await openDemo(
      mode,
      '/customization/form-fields',
      '[data-demo="form-field"] input',
      true,
    );
    const fieldStart = (Date.now() - fields.started) / 1000;
    await fields.page.screenshot({ path: join(imageDir, `form-field${suffix}.png`) });
    await fields.page.waitForTimeout(600);
    const code = fields.page.getByLabel('Employee code', { exact: true });
    await code.fill('');
    await code.pressSequentially('abp-vue', { delay: 150 });
    if ((await code.inputValue()) !== 'ABP-VUE')
      throw new Error('The custom Employee code control did not uppercase the input.');
    await fields.page.waitForTimeout(900);
    await fields.page.getByRole('button', { name: 'Save locally', exact: true }).click();
    await fields.page
      .locator('output')
      .filter({ hasText: /"EmployeeCode":\s*"ABP-VUE"/ })
      .waitFor();
    await fields.page.waitForTimeout(1400);
    await saveClip(fields, `form-field${suffix}`, fieldStart);

    const wrapper = await openDemo(
      mode,
      '/customization/replacement',
      '[data-demo="page-wrapper"] table',
      true,
    );
    await wrapper.page
      .getByText('This wrapper adds a notice and keeps the original table.', { exact: true })
      .waitFor();
    await wrapper.page.screenshot({ path: join(imageDir, `page-wrapper${suffix}.png`) });
    await wrapper.page.getByRole('button', { name: 'Original page', exact: true }).click();
    await wrapper.page
      .getByText('This wrapper adds a notice and keeps the original table.', { exact: true })
      .waitFor({ state: 'hidden' });
    const wrapperStart = (Date.now() - wrapper.started) / 1000;
    await wrapper.page.waitForTimeout(900);
    await wrapper.page.getByRole('button', { name: 'Add notice', exact: true }).click();
    await wrapper.page
      .getByText('This wrapper adds a notice and keeps the original table.', { exact: true })
      .waitFor();
    await wrapper.page.waitForTimeout(1200);
    await wrapper.page.getByRole('button', { name: 'Original page', exact: true }).click();
    await wrapper.page
      .getByText('This wrapper adds a notice and keeps the original table.', { exact: true })
      .waitFor({ state: 'hidden' });
    await wrapper.page.waitForTimeout(1000);
    await wrapper.page.getByRole('button', { name: 'Add notice', exact: true }).click();
    await wrapper.page
      .getByText('This wrapper adds a notice and keeps the original table.', { exact: true })
      .waitFor();
    await wrapper.page.waitForTimeout(1200);
    await saveClip(wrapper, `page-wrapper${suffix}`, wrapperStart);

    const workflow = await openDemo(
      mode,
      '/components/extensible-table',
      '.docs-demo tbody tr',
      true,
    );
    const { page } = workflow;
    const trimStart = (Date.now() - workflow.started) / 1000;
    await page.screenshot({ path: join(imageDir, `extension-workflow${suffix}.png`) });
    // Pacing lets readers follow the recording; selectors synchronize the interaction.
    await page.waitForTimeout(800);
    await page.getByRole('button', { name: 'New item', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog
      .getByLabel('Name', { exact: false })
      .pressSequentially('Documentation example', { delay: 65 });
    await page.waitForTimeout(600);
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await page.getByRole('cell', { name: 'Documentation example', exact: true }).waitFor();
    await page.waitForTimeout(1000);
    const row = page.getByRole('row').filter({ hasText: 'Documentation example' });
    await row.locator('summary').click();
    await row.getByRole('button', { name: 'Edit', exact: true }).click();
    await dialog.getByLabel('Name', { exact: false }).fill('Updated documentation example');
    await page.waitForTimeout(800);
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await page.getByRole('cell', { name: 'Updated documentation example', exact: true }).waitFor();
    await page.waitForTimeout(1200);
    await saveClip(workflow, `extension-workflow${suffix}`, trimStart);
    console.log(`Captured customization examples in ${mode} mode.`);
  }
  await writeFile(
    join(mediaDir, 'capture.json'),
    JSON.stringify(
      {
        viewport,
        command: 'DOCS_BASE_URL=http://127.0.0.1:5180 node scripts/capture-customization-media.mjs',
        examples: [
          'docs/examples/CustomizationActionsExample.vue',
          'docs/examples/CustomizationFieldsExample.vue',
          'docs/examples/CustomizationWrapperExample.vue',
          'docs/examples/ui-extension-workspace.vue',
        ],
        data: 'Local in-memory examples using the documented Vue components and extension APIs.',
      },
      null,
      2,
    ) + '\n',
  );
} finally {
  for (const context of contexts) await context.close();
  await browser.close();
  await rm(temporary, { recursive: true, force: true });
}

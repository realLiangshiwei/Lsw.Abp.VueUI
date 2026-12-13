// @vitest-environment jsdom
import { ABP_INJECTOR_KEY, createInjector, LocalizationService } from '@lsw-abpvue/core';
import { plainTheme } from '@lsw-abpvue/theme-shared/testing';
import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import AbpCmsHtmlEditor from './AbpCmsHtmlEditor.vue';

const visual = '.tiptap[contenteditable]';
const question = '::CmsKitProUi:QuestionText';

async function render(modelValue: string) {
  const injector = createInjector(plainTheme.providers);
  const translate = vi
    .spyOn(injector.get(LocalizationService), 't')
    .mockImplementation(key => (typeof key === 'string' ? key : (key.key ?? '')));
  const view = mount(AbpCmsHtmlEditor, {
    attachTo: document.body,
    props: { modelValue },
    global: { provide: { [ABP_INJECTOR_KEY]: injector }, mocks: { $t: (key: string) => key } },
  });
  onTestFinished(() => {
    view.unmount();
    translate.mockRestore();
    injector.destroy();
    document.body.replaceChildren();
  });
  await vi.waitFor(() => expect(view.find(visual).exists()).toBe(true));
  return view;
}

describe('FAQ HTML editor', () => {
  it('opens stored HTML with links, lists and tables without rewriting it', async () => {
    const view = await render(
      '<ul><li><a href="https://example.org/help">Help</a></li></ul>' +
        '<table><tbody><tr><th>Plan</th><td>Basic</td></tr></tbody></table>',
    );
    const field = view.get(visual);
    expect(field.attributes('role')).toBe('textbox');
    expect(field.attributes('aria-multiline')).toBe('true');
    expect(field.attributes('aria-label')).toBe(question);
    expect(field.get('ul li a').attributes('href')).toBe('https://example.org/help');
    expect(field.get('table th').text()).toBe('Plan');
    expect(field.get('table td').text()).toBe('Basic');
    expect(view.emitted('update:modelValue')).toBeUndefined();
  });

  it('edits Markdown, emits HTML and displays the result in visual mode', async () => {
    const view = await render('<p><strong>Draft</strong></p>');
    await view.get('[data-mode=markdown]').trigger('click');
    const field = view.get('textarea');
    expect(field.attributes('aria-label')).toContain(question);
    expect(field.element.value).toContain('**Draft**');
    expect(view.emitted('update:modelValue')).toBeUndefined();

    await field.setValue('## Help\n\nRead the **guide**.');
    const result = view.emitted('update:modelValue')?.at(-1)?.[0];
    expect(result).toContain('<h2>Help</h2>');
    expect(result).toContain('<strong>guide</strong>');
    await view.get('[data-mode=visual]').trigger('click');
    expect(view.get(visual).get('h2').text()).toBe('Help');
    expect(view.get(visual).get('strong').text()).toBe('guide');
    expect(view.emitted('update:modelValue')).toHaveLength(1);
  });

  it('saves a visual heading change and keeps its accessible formatting state in sync', async () => {
    const view = await render('<p>Getting started</p>');
    const heading = view.get('[aria-label="::CmsKitProUi:EditorHeading"]');
    expect(heading.attributes('aria-pressed')).toBe('false');
    await heading.trigger('click');
    expect(heading.attributes('aria-pressed')).toBe('true');
    expect(view.get(visual).get('h2').text()).toBe('Getting started');
    expect(view.emitted('update:modelValue')?.at(-1)?.[0]).toContain('<h2>Getting started</h2>');
  });

  it('reflects external HTML updates in both modes without emitting edits', async () => {
    const view = await render('<p>First</p>');
    await view.setProps({ modelValue: '<p>Second</p>' });
    expect(view.get(visual).text()).toBe('Second');
    await view.get('[data-mode=markdown]').trigger('click');
    await view.setProps({ modelValue: '<p><strong>Last</strong></p>' });
    expect(view.get('textarea').element.value).toContain('**Last**');
    await view.get('[data-mode=visual]').trigger('click');
    expect(view.get(visual).get('strong').text()).toBe('Last');
    expect(view.emitted('update:modelValue')).toBeUndefined();
  });

  it('preserves a table, list and image through a Markdown edit', async () => {
    const view = await render(
      '<p>Plans</p><table><thead><tr><th>Name</th><th>Seats</th></tr></thead>' +
        '<tbody><tr><td>Basic</td><td>1</td></tr><tr><td>Team</td><td>5</td></tr></tbody></table>' +
        '<ul><li>Sign in</li><li>Choose a plan</li></ul>' +
        '<p><img src="/images/plans.png" alt="Plans overview"></p>',
    );
    await view.get('[data-mode=markdown]').trigger('click');
    const field = view.get('textarea');
    await field.setValue(field.element.value.replace('Basic', 'Starter'));
    const result = view.emitted('update:modelValue')?.at(-1)?.[0];
    expect(result).toContain('<table');
    expect(result).toContain('<ul>');
    expect(result).toContain('/images/plans.png');
    await view.get('[data-mode=visual]').trigger('click');
    const content = view.get(visual);
    expect(content.findAll('tr')).toHaveLength(3);
    expect(content.findAll('td').map(cell => cell.text())).toEqual(['Starter', '1', 'Team', '5']);
    expect(content.findAll('ul li').map(item => item.text())).toEqual(['Sign in', 'Choose a plan']);
    expect(content.get('img[src="/images/plans.png"]').attributes('alt')).toBe('Plans overview');
  });

  it('removes embedded objects and disallowed link protocols while keeping the text', async () => {
    const view = await render(
      '<p><a href="file:///manual.txt">Manual</a></p><object type="text/plain"></object>',
    );
    expect(view.get(visual).text()).toContain('Manual');
    expect(view.find('object').exists()).toBe(false);
    expect(view.find('a[href^="file:"]').exists()).toBe(false);
    await view.get('[data-mode=markdown]').trigger('click');
    await view.get('textarea').setValue('[Manual](file:///manual.txt)');
    const result = view.emitted('update:modelValue')?.at(-1)?.[0];
    expect(result).toContain('Manual');
    expect(result).not.toContain('file:');
  });

  it('preserves completed and open tasks in existing FAQ answers', async () => {
    const view = await render(
      '<ul><li data-task="" data-task-checked="">Done</li><li data-task="">Next</li></ul>',
    );
    const boxes = view.get(visual).findAll<HTMLInputElement>('input[type=checkbox]');
    expect(boxes.map(box => box.element.checked)).toEqual([true, false]);
    await view.get('[data-mode=markdown]').trigger('click');
    const markdown = view.get('textarea').element.value;
    expect(markdown).toContain('[x] Done');
    expect(markdown).toContain('[ ] Next');
    expect(view.emitted('update:modelValue')).toBeUndefined();
  });

  it('keeps local file URLs out of the image preview and saved HTML', async () => {
    const view = await render('');
    await view.get('[data-mode=markdown]').trigger('click');
    await view.get('textarea').setValue('Preview ![Guide](file:///guide.png)');
    await view.get('[data-mode=visual]').trigger('click');
    expect(view.find('img[src^="file:"]').exists()).toBe(false);
    const result = view.emitted('update:modelValue')?.at(-1)?.[0];
    expect(result).toContain('Preview');
    expect(result).not.toContain('file:');
  });

  it.each(['readonly', 'disabled'] as const)('prevents edits in both modes when %s', async flag => {
    const view = await render('<p>Locked</p>');
    await view.setProps({ [flag]: true });
    expect(view.get(visual).element.closest('[inert]')).not.toBeNull();
    expect(view.get(visual).attributes('contenteditable')).toBe('false');
    await view.setProps({ [flag]: false });
    expect(view.get(visual).attributes('contenteditable')).toBe('true');

    await view.get('[data-mode=markdown]').trigger('click');
    await view.setProps({ [flag]: true });
    const field = view.get('textarea');
    expect(field.element.closest('[inert]')).not.toBeNull();
    expect(field.element.disabled || field.element.readOnly).toBe(true);
    await field.setValue('Changed');
    await flushPromises();
    expect(view.emitted('update:modelValue')).toBeUndefined();
  });
});

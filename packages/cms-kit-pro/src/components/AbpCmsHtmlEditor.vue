<template>
  <div class="abp-cms-editor" :inert="locked">
    <div class="editor-bar">
      <div class="editor-actions" role="group" :aria-label="text('Formatting')">
        <template v-if="!markdown">
          <button
            v-for="tool of tools"
            :key="tool.name"
            type="button"
            :aria-label="text(tool.name)"
            :title="text(tool.name)"
            :aria-pressed="tool.active ? editor?.isActive(tool.active) : undefined"
            @mousedown.prevent
            @click="run(tool)"
          >
            <i :class="'bi bi-' + tool.icon" aria-hidden="true" />
          </button>
        </template>
      </div>
      <div class="editor-modes">
        <button
          type="button"
          data-mode="visual"
          :aria-pressed="!markdown"
          @click="changeMode(false)"
        >
          {{ text('Visual') }}
        </button>
        <button
          type="button"
          data-mode="markdown"
          :aria-pressed="markdown"
          @click="changeMode(true)"
        >
          {{ text('Markdown') }}
        </button>
      </div>
    </div>
    <div v-if="insert" class="editor-insert" @keydown.esc.stop.prevent="closeInsert">
      <input
        ref="address"
        v-model.trim="url"
        dir="ltr"
        :aria-label="text('Url')"
        :placeholder="text('Url')"
        @keydown.enter.prevent="confirmInsert"
      />
      <input
        v-if="insert === 'image'"
        v-model="description"
        :aria-label="text('ImageDescription')"
        :placeholder="text('ImageDescription')"
        @keydown.enter.prevent="confirmInsert"
      />
      <button type="button" :disabled="!validAddress" @click="confirmInsert">
        {{ text('Insert') }}
      </button>
      <button type="button" @click="closeInsert">{{ $t('AbpUi::Cancel') }}</button>
    </div>
    <textarea
      v-if="markdown"
      :value="draft"
      :aria-label="label"
      :readonly="locked"
      dir="auto"
      @input="editMarkdown"
    />
    <div v-show="!markdown" ref="host" class="editor-document" />
  </div>
</template>

<script setup lang="ts">
import type { FormProp } from '@lsw-abpvue/components';
import { useLocalization } from '@lsw-abpvue/core';
import { Editor, type ChainedCommands } from '@tiptap/core';
import { Image } from '@tiptap/extension-image';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import { TableKit } from '@tiptap/extension-table';
import { Markdown } from '@tiptap/markdown';
import { StarterKit } from '@tiptap/starter-kit';
import DOMPurify from 'dompurify';
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  triggerRef,
  useTemplateRef,
  watch,
} from 'vue';

const props = defineProps<{
  modelValue: string;
  disabled?: boolean | undefined;
  readonly?: boolean | undefined;
  prop?: FormProp<unknown> | undefined;
  record?: unknown;
}>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
const localization = useLocalization();
const text = (name: string) => localization.t(`::CmsKitProUi:Editor${name}`);
const label = computed(() =>
  localization.t(props.prop?.displayName ?? '::CmsKitProUi:QuestionText'),
);
const locked = computed(() => !!(props.disabled || props.readonly));
const host = useTemplateRef('host');
const editor = shallowRef<Editor>();
const markdown = ref(false);
const draft = ref('');
const insert = ref<'image' | 'link'>();
const address = useTemplateRef('address');
const url = ref('');
const description = ref('');

function allowedUrl(value: string, image: boolean): boolean {
  if (!value || !URL.canParse(value, document.baseURI)) return false;
  const { protocol } = new URL(value, document.baseURI);
  return (
    ['https:', 'http:'].includes(protocol) || (!image && ['mailto:', 'tel:'].includes(protocol))
  );
}

const validAddress = computed(() => allowedUrl(url.value, insert.value === 'image'));

// Markdown and input rules can create an image without going through the URL field.
const faqImage = Image.extend({
  renderHTML({ HTMLAttributes }) {
    const { src, alt } = HTMLAttributes;
    if (
      typeof src === 'string' &&
      (allowedUrl(src, true) ||
        /^data:image\/(?:png|jpe?g|gif|webp|avif);base64,[a-z\d+/]+=*$/i.test(src))
    ) {
      return ['img', HTMLAttributes];
    }
    return ['span', {}, typeof alt === 'string' ? alt : ''];
  },
}).configure({ inline: true, allowBase64: true });

function openInsert(kind: 'link' | 'image'): void {
  insert.value = kind;
  url.value = kind === 'link' ? (editor.value?.getAttributes('link').href ?? '') : '';
  description.value = '';
  void nextTick(() => address.value?.focus());
}

function closeInsert(): void {
  insert.value = undefined;
  editor.value?.commands.focus();
}

function confirmInsert(): void {
  const instance = editor.value;
  if (!instance || locked.value || !validAddress.value) return;
  const chain = instance.chain().focus();
  if (insert.value === 'image') {
    chain.setImage({ src: url.value, alt: description.value }).run();
  } else if (instance.state.selection.empty && !instance.isActive('link')) {
    chain
      .insertContent({
        type: 'text',
        text: url.value,
        marks: [{ type: 'link', attrs: { href: url.value } }],
      })
      .run();
  } else {
    chain.extendMarkRange('link').setLink({ href: url.value }).run();
  }
  insert.value = undefined;
}

interface Tool {
  name: string;
  icon: string;
  active?: string;
  command: (chain: ChainedCommands) => ChainedCommands | void;
}

const tools = computed<Tool[]>(() => {
  const items: Tool[] = [
    {
      name: 'Heading',
      icon: 'type-h2',
      active: 'heading',
      command: c => c.toggleHeading({ level: 2 }),
    },
    { name: 'Bold', icon: 'type-bold', active: 'bold', command: c => c.toggleBold() },
    { name: 'Italic', icon: 'type-italic', active: 'italic', command: c => c.toggleItalic() },
    {
      name: 'Underline',
      icon: 'type-underline',
      active: 'underline',
      command: c => c.toggleUnderline(),
    },
    {
      name: 'Strike',
      icon: 'type-strikethrough',
      active: 'strike',
      command: c => c.toggleStrike(),
    },
    {
      name: 'Quote',
      icon: 'blockquote-left',
      active: 'blockquote',
      command: c => c.toggleBlockquote(),
    },
    {
      name: 'BulletList',
      icon: 'list-ul',
      active: 'bulletList',
      command: c => c.toggleBulletList(),
    },
    {
      name: 'OrderedList',
      icon: 'list-ol',
      active: 'orderedList',
      command: c => c.toggleOrderedList(),
    },
    { name: 'TaskList', icon: 'list-check', active: 'taskList', command: c => c.toggleTaskList() },
    { name: 'Code', icon: 'code', active: 'code', command: c => c.toggleCode() },
    {
      name: 'CodeBlock',
      icon: 'code-square',
      active: 'codeBlock',
      command: c => c.toggleCodeBlock(),
    },
    { name: 'Rule', icon: 'hr', command: c => c.setHorizontalRule() },
    { name: 'Link', icon: 'link-45deg', active: 'link', command: () => openInsert('link') },
    { name: 'Image', icon: 'image', command: () => openInsert('image') },
    { name: 'Undo', icon: 'arrow-counterclockwise', command: c => c.undo() },
    { name: 'Redo', icon: 'arrow-clockwise', command: c => c.redo() },
  ];
  if (editor.value?.isActive('link')) {
    items.push({ name: 'Unlink', icon: 'link', command: c => c.unsetLink() });
  }
  if (editor.value?.isActive('table')) {
    items.push(
      { name: 'AddRow', icon: 'plus-square', command: c => c.addRowAfter() },
      { name: 'AddColumn', icon: 'plus-square-dotted', command: c => c.addColumnAfter() },
      { name: 'DeleteTable', icon: 'trash', command: c => c.deleteTable() },
    );
  } else {
    items.push({ name: 'Table', icon: 'table', command: c => c.insertTable({ rows: 3, cols: 3 }) });
  }
  return items;
});

function run(tool: Tool): void {
  if (locked.value || !editor.value) return;
  tool.command(editor.value.chain().focus())?.run();
}

function sanitize(html: string): string {
  const body = DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'button', 'select', 'textarea'],
    FORBID_ATTR: ['style'],
    RETURN_DOM: true,
  });
  if (!body) return '';
  // Earlier FAQ answers stored the checkbox state on each list item.
  for (const item of body.querySelectorAll('ul > li[data-task]')) {
    item.parentElement?.setAttribute('data-type', 'taskList');
    item.setAttribute('data-type', 'taskItem');
    item.setAttribute('data-checked', String(item.hasAttribute('data-task-checked')));
  }
  return body.innerHTML;
}

function publish(instance: Editor): void {
  if (locked.value) return;
  emit('update:modelValue', instance.isEmpty ? '' : sanitize(instance.getHTML()));
}

function changeMode(value: boolean): void {
  if (locked.value || !editor.value || markdown.value === value) return;
  insert.value = undefined;
  if (value) draft.value = editor.value.getMarkdown();
  markdown.value = value;
}

function editMarkdown(event: Event): void {
  const instance = editor.value;
  if (!instance || locked.value) return;
  draft.value = (event.target as HTMLTextAreaElement).value;
  instance.commands.setContent(draft.value, { contentType: 'markdown', emitUpdate: false });
  publish(instance);
}

const attributes = () => ({ role: 'textbox', 'aria-label': label.value, 'aria-multiline': 'true' });
onMounted(() => {
  if (!host.value) return;
  editor.value = new Editor({
    element: host.value,
    editable: !locked.value,
    injectCSS: false,
    extensions: [
      StarterKit.configure({
        link: { openOnClick: false, isAllowedUri: href => allowedUrl(href, false) },
      }),
      faqImage,
      TableKit,
      TaskList,
      TaskItem.configure({
        nested: true,
        a11y: { checkboxLabel: node => node.textContent || text('TaskList') },
      }),
      Markdown,
    ],
    content: sanitize(props.modelValue ?? ''),
    editorProps: { attributes, transformPastedHTML: sanitize },
    onTransaction: () => triggerRef(editor),
    onUpdate: ({ editor }) => publish(editor),
  });
});
watch(label, () =>
  editor.value?.setOptions({ editorProps: { attributes, transformPastedHTML: sanitize } }),
);
watch(locked, value => editor.value?.setEditable(!value, false));
watch(
  () => props.modelValue,
  value => {
    const instance = editor.value;
    if (!instance || value === (instance.isEmpty ? '' : sanitize(instance.getHTML()))) return;
    instance.commands.setContent(sanitize(value ?? ''), { emitUpdate: false });
    if (markdown.value) draft.value = instance.getMarkdown();
  },
);
onBeforeUnmount(() => editor.value?.destroy());
</script>

<style scoped>
.abp-cms-editor {
  min-width: 0;
  color: var(--bs-body-color, #25314a);
  background: var(--bs-body-bg, #fff);
  border: 1px solid var(--bs-border-color, #dce2ec);
  border-radius: 0.5rem;
  overflow: hidden;
}
.abp-cms-editor:focus-within {
  border-color: var(--bs-primary, #0d6efd);
}
.editor-bar,
.editor-actions,
.editor-modes,
.editor-insert {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.125rem;
}
.editor-bar,
.editor-insert {
  padding: 0.375rem;
  border-bottom: 1px solid var(--bs-border-color, #dce2ec);
  background: var(--bs-tertiary-bg, #f7f8fa);
}
.editor-modes {
  margin-inline-start: auto;
  font-size: 0.875rem;
}
button {
  background: transparent;
  color: inherit;
  border: none;
  padding: 0.375rem 0.5rem;
  border-radius: 0.375rem;
}
button:hover,
button[aria-pressed='true'] {
  color: var(--bs-primary-text-emphasis, #0949a3);
  background: var(--bs-primary-bg-subtle, #dbeafe);
}
.editor-insert input {
  min-width: 0;
  flex: 1 1 12rem;
  background: var(--bs-body-bg, #fff);
  border: 1px solid var(--bs-border-color, #dce2ec);
  border-radius: 0.375rem;
  padding: 0.375rem;
  color: inherit;
}
textarea,
.editor-document :deep(.tiptap) {
  display: block;
  width: 100%;
  color: inherit;
  background: transparent;
  min-height: 18rem;
  max-height: 55vh;
  padding: 1rem;
  overflow: auto;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  outline: 0;
  border: none;
}
textarea {
  font-family: monospace;
}
.editor-document :deep(img) {
  max-width: 100%;
}
.editor-document :deep(table) {
  border-collapse: collapse;
  width: 100%;
}
.editor-document :deep(th),
.editor-document :deep(td) {
  border: 1px solid var(--bs-border-color, #dce2ec);
  padding: 0.375rem;
}
.editor-document :deep(ul[data-type='taskList']) {
  list-style: none;
  padding-inline-start: 0;
}
.editor-document :deep(li[data-type='taskItem']) {
  display: flex;
  gap: 0.5rem;
}
</style>

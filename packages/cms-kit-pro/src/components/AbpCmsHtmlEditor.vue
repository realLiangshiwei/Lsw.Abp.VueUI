<template>
  <div class="abp-cms-editor" :inert="disabled || readonly"><div ref="host" /></div>
</template>
<script setup lang="ts">
// eslint-disable-next-line @typescript-eslint/triple-slash-reference -- Needed by released source.
/// <reference path="../types/toast-ui-editor.d.ts" />
import type Editor from '@toast-ui/editor';
import type { FormProp } from '@lsw-abpvue/components';
import '@toast-ui/editor/dist/toastui-editor.css';
import { inject, ConfigStateService, useLocalization } from '@lsw-abpvue/core';
import { onBeforeUnmount, onMounted, useTemplateRef, watch, computed } from 'vue';
const props = defineProps<{
  modelValue: string;
  disabled?: boolean | undefined;
  readonly?: boolean | undefined;
  prop?: FormProp<unknown> | undefined;
  record?: unknown;
}>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
const config = inject(ConfigStateService);
const localization = useLocalization();
const label = computed(() =>
  localization.t(props.prop?.displayName ?? '::CmsKitProUi:QuestionText'),
);
const host = useTemplateRef('host');
let editor: Editor | undefined;
let disposed = false;
onMounted(async () => {
  const { default: EditorConstructor } = await import('@toast-ui/editor');
  await Promise.all([
    import('@toast-ui/editor/dist/i18n/zh-cn'),
    import('@toast-ui/editor/dist/i18n/zh-tw'),
    import('@toast-ui/editor/dist/i18n/ar'),
  ]);
  if (disposed || !host.value) return;
  const culture = config.snapshot().localization.currentCulture.cultureName;
  const language =
    culture === 'zh-Hans'
      ? 'zh-CN'
      : culture === 'zh-Hant'
        ? 'zh-TW'
        : culture?.startsWith('ar')
          ? 'ar'
          : 'en-US';
  editor = new EditorConstructor({
    el: host.value,
    initialValue: props.modelValue,
    initialEditType: 'wysiwyg',
    previewStyle: 'vertical',
    language,
    height: '360px',
    usageStatistics: false,
    events: {
      change: () => {
        if (editor) emit('update:modelValue', editor.getHTML());
      },
    },
  });
  labelEditor();
});
function labelEditor() {
  host.value?.querySelectorAll('[contenteditable=true]').forEach(element => {
    element.setAttribute('role', 'textbox');
    element.setAttribute('aria-label', label.value);
    element.setAttribute('aria-multiline', 'true');
  });
}
watch(label, labelEditor);
watch(
  () => props.modelValue,
  value => {
    if (editor && editor.getHTML() !== value) editor.setHTML(value, false);
  },
);
onBeforeUnmount(() => {
  disposed = true;
  editor?.destroy();
});
</script>
<style scoped>
.abp-cms-editor {
  min-width: 0;
  border-radius: 0.5rem;
  overflow: hidden;
}
.abp-cms-editor :deep(.toastui-editor-defaultUI),
.abp-cms-editor :deep(.toastui-editor-ww-container),
.abp-cms-editor :deep(.toastui-editor-md-container),
.abp-cms-editor :deep(.toastui-editor-defaultUI-toolbar),
.abp-cms-editor :deep(.toastui-editor-mode-switch),
.abp-cms-editor :deep(.toastui-editor-md-tab-container) {
  background: var(--bs-body-bg, #fff);
  color: var(--bs-body-color, #25314a);
  border-color: var(--bs-border-color, #e2e8f0);
}
.abp-cms-editor :deep(.toastui-editor-contents),
.abp-cms-editor :deep(.ProseMirror),
.abp-cms-editor :deep(.toastui-editor-md-heading),
.abp-cms-editor :deep(.toastui-editor-md-paragraph),
.abp-cms-editor :deep(.toastui-editor-contents h1),
.abp-cms-editor :deep(.toastui-editor-contents h2),
.abp-cms-editor :deep(.toastui-editor-contents h3) {
  color: var(--bs-body-color, #25314a);
  font-family: inherit;
}
</style>

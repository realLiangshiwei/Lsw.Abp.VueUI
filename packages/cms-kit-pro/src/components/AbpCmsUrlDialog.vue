<template>
  <AbpCmsDialog
    v-model:visible="visible"
    :state="state"
    :title="id ? 'AbpUi::Edit' : 'CmsKit::ForwardaUrl'"
    :ready="!!form"
    :dirty="form?.form.dirty"
    @refresh="load"
    @save="save"
  >
    <AbpExtensibleForm v-if="form" :form="form" :record="record" />
    <section v-if="isRegex" class="abp-cms-regex-preview">
      <AbpFormField :label="$t('::CmsKitProUi:TestInput')"
        ><template #default="field"><AbpInput :id="field.id" v-model="testInput" /></template
      ></AbpFormField>
      <AbpFormField :label="$t('::CmsKitProUi:TestOutput')"
        ><template #default="field"
          ><AbpInput
            :id="field.id"
            :model-value="preview ?? $t(previewError ? 'AbpUi::Error' : '::CmsKitProUi:NoMatch')"
            readonly /></template
      ></AbpFormField>
    </section>
  </AbpCmsDialog>
</template>
<script setup lang="ts">
// eslint-disable-next-line @typescript-eslint/triple-slash-reference -- Needed by released source.
/// <reference path="../types/url-preview-worker.d.ts" />
import { AbpExtensibleForm } from '@lsw-abpvue/components';
import { inject } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import { UrlShortingAdminService, type ShortenedUrlDto } from '@lsw-abpvue/cms-kit-pro/proxy';
import { AbpFormField, AbpInput } from '@lsw-abpvue/theme-shared';
import { computed, onMounted, onScopeDispose, ref, watch } from 'vue';
import { CmsKitProAdminComponents as Keys } from '../enums/components.js';
import { useCmsForm } from '../utils/use-cms-form.js';
import { useCmsKitPro } from '../utils/use-cms-kit-pro.js';
import AbpCmsDialog from './AbpCmsDialog.vue';
import UrlPreviewWorker from '../utils/url-preview.worker.ts?worker&inline';
const props = defineProps<{ id?: string | undefined }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const service = inject(UrlShortingAdminService);
const state = useCmsKitPro('urls');
const visible = ref(true);
const { form, record, build, toRequestBody } = useCmsForm<ShortenedUrlDto>(Keys.ShortenedUrlModal);
const policy = props.id ? Policy.UrlShortingUpdate : Policy.UrlShortingCreate;
const testInput = ref('');
const preview = ref<string>();
const previewError = ref(false);
const isRegex = computed(() => Boolean(form.value?.form.get('isRegex')?.value));
let worker: Worker | undefined;
let timeout: ReturnType<typeof setTimeout> | undefined;
function stopPreview() {
  worker?.terminate();
  worker = undefined;
  clearTimeout(timeout);
}
watch(
  () => [form.value?.form.value, testInput.value],
  () => {
    stopPreview();
    preview.value = undefined;
    previewError.value = false;
    if (!isRegex.value || !testInput.value || typeof Worker === 'undefined') return;
    worker = new UrlPreviewWorker();
    worker.onmessage = (event: MessageEvent<{ output?: string; error?: boolean }>) => {
      preview.value = event.data.output;
      previewError.value = !!event.data.error;
      stopPreview();
    };
    worker.onerror = () => {
      previewError.value = true;
      stopPreview();
    };
    worker.postMessage({
      source: String(form.value?.form.get('source')?.value ?? ''),
      target: String(form.value?.form.get('target')?.value ?? ''),
      input: testInput.value,
    });
    timeout = setTimeout(() => {
      previewError.value = true;
      stopPreview();
    }, 500);
  },
  { deep: true },
);
onScopeDispose(stopPreview);
async function load() {
  if (state.unknown.value && !props.id) {
    emit('saved');
    emit('close');
    return;
  }
  if (!props.id) {
    build();
    state.unknown.value = false;
    return;
  }
  await state.run(policy, options => service.get(props.id ?? '', options), build);
}
async function save() {
  if (!form.value?.form.validate()) return;
  const body = toRequestBody();
  await state.run(
    policy,
    options =>
      props.id
        ? service.update(props.id, { target: String(body.target ?? '') }, options)
        : service.create(
            {
              source: String(body.source ?? ''),
              target: String(body.target ?? ''),
              isRegex: Boolean(body.isRegex),
            },
            options,
          ),
    () => {
      state.toaster.success('AbpUi::SavedSuccessfully');
      emit('saved');
      emit('close');
    },
    true,
  );
}
watch(visible, value => {
  if (!value) emit('close');
});
onMounted(load);
</script>
<style scoped>
.abp-cms-regex-preview {
  border-top: 1px solid var(--bs-border-color, #e2e8f0);
  padding-top: 1.25rem;
  margin-top: 1rem;
}
</style>

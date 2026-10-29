<template>
  <AbpCmsDialog
    v-model:visible="visible"
    :state="state"
    :title="
      mode === 'import'
        ? '::CmsKitProUi:Import'
        : mode === 'preferences'
          ? '::CmsKitProUi:EditPreferences'
          : 'CmsKit::Details'
    "
    :ready="ready"
    :readonly="mode === 'details' || !!output"
    :dirty="dirty"
    :disabled="mode === 'import' && (!!output || !file)"
    :save-text="mode === 'import' ? '::CmsKitProUi:Upload' : undefined"
    @refresh="load"
    @save="save"
  >
    <template v-if="mode === 'import'">
      <AbpButton
        variant="secondary"
        class="abp-cms-secondary-action"
        :disabled="state.busy.value"
        @click="sample"
        >{{ $t('::CmsKitProUi:DownloadTemplateFile') }}</AbpButton
      >
      <AbpFormField :label="$t('::CmsKitProUi:ChooseFile')" required
        ><template #default="field"
          ><input
            :id="field.id"
            type="file"
            class="abp-cms-file-input"
            accept=".csv,text/csv"
            @change="chooseFile" /></template
      ></AbpFormField>
      <p v-if="file">{{ file.name }}</p>
      <dl v-if="output" class="abp-cms-import-result" role="status">
        <dt>{{ $t('::CmsKitProUi:Success') }}</dt>
        <dd>{{ output.succeededCount }} / {{ output.allCount }}</dd>
        <dt>{{ $t('::CmsKitProUi:Failed') }}</dt>
        <dd>{{ output.failedCount }}</dd>
      </dl>
      <AbpButton
        v-if="output?.invalidNewslettersDownloadToken"
        variant="secondary"
        class="abp-cms-secondary-action"
        @click="invalidFile"
        >{{ $t('CmsKit::ExportCSV') }} · {{ $t('::CmsKitProUi:Failed') }}</AbpButton
      >
    </template>
    <template v-else-if="detail">
      <h3 class="abp-cms-newsletter-email">{{ detail.emailAddress }}</h3>
      <template v-if="mode === 'preferences'">
        <AbpToggle
          :model-value="allSelected"
          :label="$t('CmsKit::SelectAll')"
          @update:model-value="toggleAll($event === true)"
        />
        <div
          v-for="(preference, index) in preferences"
          :key="preference.preference ?? index"
          class="abp-cms-preference"
        >
          <AbpToggle
            v-model="preference.isSelectedByEmailAddress"
            :label="preference.displayPreference || preference.preference || ''"
          />
          <p v-if="preference.definition">{{ preference.definition }}</p>
        </div>
      </template>
      <dl v-else class="abp-cms-newsletter-details">
        <dt>{{ $t('CmsKit::CreationTime') }}</dt>
        <dd>{{ formatDate(detail.creationTime) }}</dd>
        <template v-for="(preference, index) in detail.preferences" :key="index">
          <dt>{{ $t('CmsKit::Preference') }}</dt>
          <dd>{{ preference.preference }}</dd>
          <dt>{{ $t('CmsKit::Source') }}</dt>
          <dd>{{ preference.source }}</dd>
          <dt>{{ $t('CmsKit::Url') }}</dt>
          <dd>{{ preference.sourceUrl }}</dd>
        </template>
      </dl>
    </template>
  </AbpCmsDialog>
</template>
<script setup lang="ts">
import { inject, WindowService } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import {
  NewsletterRecordAdminService,
  type ImportNewslettersFromFileOutput,
  type NewsletterPreferenceDetailsDto,
  type NewsletterRecordWithDetailsDto,
} from '@lsw-abpvue/cms-kit-pro/proxy';
import { AbpButton, AbpFormField, AbpToggle } from '@lsw-abpvue/theme-shared';
import { computed, onMounted, ref, shallowRef, watch } from 'vue';
import { formatCmsDate } from '../utils/format.js';
import { requireDownloadToken } from '../utils/downloads.js';
import { useCmsKitPro } from '../utils/use-cms-kit-pro.js';
import AbpCmsDialog from './AbpCmsDialog.vue';
const props = defineProps<{
  mode: 'details' | 'preferences' | 'import';
  id?: string | undefined;
}>();
const emit = defineEmits<{ close: []; saved: [] }>();
const service = inject(NewsletterRecordAdminService);
const browser = inject(WindowService);
const state = useCmsKitPro('newsletters');
const visible = ref(true);
const ready = ref(false);
const detail = shallowRef<NewsletterRecordWithDetailsDto>();
const preferences = ref<NewsletterPreferenceDetailsDto[]>([]);
const initial = ref('[]');
const file = shallowRef<File>();
const output = shallowRef<ImportNewslettersFromFileOutput>();
const dirty = computed(() =>
  props.mode === 'import'
    ? !!file.value && !output.value
    : props.mode === 'preferences' && JSON.stringify(preferences.value) !== initial.value,
);
const allSelected = computed(
  () =>
    preferences.value.length > 0 && preferences.value.every(item => item.isSelectedByEmailAddress),
);
const policy =
  props.mode === 'import'
    ? Policy.NewslettersImport
    : props.mode === 'preferences'
      ? Policy.NewslettersEditPreferences
      : Policy.Newsletters;
function toggleAll(value: boolean) {
  for (const item of preferences.value) item.isSelectedByEmailAddress = value;
}
async function load() {
  if (state.unknown.value && props.mode === 'import') {
    emit('saved');
    emit('close');
    return;
  }
  if (props.mode === 'import') {
    state.readError.value = false;
    ready.value = true;
    return;
  }
  await state.run(
    policy,
    async options => {
      const record = await service.get(props.id ?? '', options);
      return {
        record,
        preferences:
          props.mode === 'preferences'
            ? await service.getNewsletterPreferencesByEmailAddress(
                record.emailAddress ?? '',
                options,
              )
            : [],
      };
    },
    value => {
      detail.value = value.record;
      preferences.value = value.preferences;
      initial.value = JSON.stringify(value.preferences);
      ready.value = true;
    },
  );
}
function chooseFile(event: Event) {
  const input = event.target as HTMLInputElement;
  file.value = input.files?.[0];
  input.value = '';
  output.value = undefined;
}
async function save() {
  if (props.mode === 'import') {
    if (!file.value || output.value) return;
    const body = new FormData();
    body.append('File', file.value);
    await state.run(
      policy,
      options => service.importNewslettersFromFile(body, options),
      value => {
        output.value = value;
        file.value = undefined;
        emit('saved');
      },
      true,
    );
    return;
  }
  if (!detail.value?.emailAddress || props.mode !== 'preferences') return;
  await state.run(
    policy,
    options =>
      service.updatePreferences(
        {
          emailAddress: detail.value?.emailAddress ?? '',
          preferenceDetails: preferences.value.map(item => ({
            preference: item.preference,
            isEnabled: !!item.isSelectedByEmailAddress,
          })),
          source: 'Admin',
          sourceUrl: browser.nativeWindow?.location.href ?? '',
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
function sample() {
  void state.run(
    Policy.NewslettersImport,
    async options =>
      service.getImportNewslettersSampleFile(
        { token: requireDownloadToken(await service.getDownloadToken(options)) },
        options,
      ),
    blob => browser.downloadBlob(blob, 'newsletter-template.csv'),
  );
}
function invalidFile() {
  const token = output.value?.invalidNewslettersDownloadToken;
  if (token)
    void state.run(
      Policy.NewslettersImport,
      options => service.getImportInvalidNewslettersFile({ token }, options),
      blob => browser.downloadBlob(blob, 'newsletter-invalid.csv'),
    );
}
function formatDate(value: string) {
  return formatCmsDate(value, state.config.snapshot().localization.currentCulture.cultureName);
}

watch(visible, value => {
  if (!value) emit('close');
});
onMounted(load);
</script>
<style scoped>
.abp-cms-newsletter-email {
  font-size: 1.15rem;
  margin-bottom: 1.5rem;
  overflow-wrap: anywhere;
}
.abp-cms-newsletter-details,
.abp-cms-import-result {
  display: grid;
  grid-template-columns: minmax(6rem, auto) 1fr;
  gap: 0.65rem 1.5rem;
  margin-top: 1rem;
  overflow-wrap: anywhere;
}
.abp-cms-newsletter-details dt,
.abp-cms-import-result dt {
  color: var(--bs-secondary-color, #64748b);
  font-weight: 500;
}
.abp-cms-preference {
  padding: 1rem 0;
  border-bottom: 1px solid var(--bs-border-color, #e2e8f0);
}
.abp-cms-preference p {
  margin: 0.4rem 0 0;
  color: var(--bs-secondary-color, #64748b);
}
.abp-cms-file-input {
  display: block;
  width: 100%;
  padding: 1.5rem 1rem;
  border: 1px dashed var(--bs-border-color, #cbd5e1);
  border-radius: 0.65rem;
  background: var(--bs-tertiary-bg, #f6f8fb);
  color: inherit;
}
.abp-cms-file-input::file-selector-button {
  border: 0;
  border-radius: 0.4rem;
  margin-inline-end: 1rem;
  padding: 0.5rem 0.75rem;
  background: var(--bs-primary-bg-subtle, #eaf0ff);
  color: var(--bs-primary-text-emphasis, #2153b2);
}
</style>

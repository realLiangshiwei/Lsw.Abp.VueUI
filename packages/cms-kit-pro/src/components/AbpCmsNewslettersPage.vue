<template>
  <AbpCmsList
    :state="state"
    title="CmsKit::NewsletterUsers"
    :searchable="false"
    @refresh="loadPreferences"
  >
    <template #filters>
      <form class="abp-cms-newsletter-filters" @submit.prevent="apply">
        <AbpFormField class="abp-cms-filter-field" :label="$t('CmsKit::EmailAddress')"
          ><template #default="field"
            ><AbpInput :id="field.id" v-model="draft.emailAddress" type="search" /></template
        ></AbpFormField>
        <AbpFormField class="abp-cms-filter-field" :label="$t('CmsKit::Source')"
          ><template #default="field"><AbpInput :id="field.id" v-model="draft.source" /></template
        ></AbpFormField>
        <AbpFormField class="abp-cms-filter-field" :label="$t('CmsKit::Preference')"
          ><template #default="field"
            ><AbpSelect
              :id="field.id"
              v-model="draft.preference"
              :options="preferenceOptions"
              clearable
              searchable /></template
        ></AbpFormField>
        <AbpButton type="submit">{{ $t('AbpUi::Search') }}</AbpButton><AbpButton
          variant="secondary"
          class="abp-cms-secondary-action"
          @click="clear"
          >{{ $t('AbpUi::Clear') }}</AbpButton
        >
      </form>
    </template>
  </AbpCmsList>
  <AbpReplaceable
    v-if="dialog?.mode === 'import'"
    :replaceable-key="Keys.NewsletterImport"
    @close="dialog = undefined"
    @saved="state.list.getWithoutPageReset"
  >
    <AbpCmsNewsletterDialog
      mode="import"
      @close="dialog = undefined"
      @saved="state.list.getWithoutPageReset"
    />
  </AbpReplaceable>
  <AbpCmsNewsletterDialog
    v-else-if="dialog"
    :id="dialog.id"
    :mode="dialog.mode"
    @close="dialog = undefined"
    @saved="state.list.getWithoutPageReset"
  />
</template>
<script setup lang="ts">
import { AbpReplaceable, inject, WindowService } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import {
  NewsletterRecordAdminService,
  type GetNewsletterRecordsRequestInput,
} from '@lsw-abpvue/cms-kit-pro/proxy';
import { AbpButton, AbpFormField, AbpInput, AbpSelect } from '@lsw-abpvue/theme-shared';
import { computed, onMounted, reactive, ref, shallowRef, watch } from 'vue';
import { CmsKitProAdminComponents as Keys } from '../enums/components.js';
import { requireDownloadToken } from '../utils/downloads.js';
import { useCmsList } from '../utils/use-cms-list.js';
import AbpCmsList from './AbpCmsList.vue';
import AbpCmsNewsletterDialog from './AbpCmsNewsletterDialog.vue';
const service = inject(NewsletterRecordAdminService);
const browser = inject(WindowService);
const draft = reactive({ emailAddress: '', source: '', preference: '' });
const filters = shallowRef<GetNewsletterRecordsRequestInput>({});
const preferences = ref<string[]>([]);
const preferenceOptions = computed(() => preferences.value.map(value => ({ value, label: value })));
const dialog = shallowRef<{
  id?: string | undefined;
  mode: 'details' | 'preferences' | 'import';
}>();
const state = useCmsList(
  Keys.NewsletterRecordList,
  'newsletters',
  (query, options) =>
    service.getList(
      { skipCount: query.skipCount, maxResultCount: query.maxResultCount, ...filters.value },
      options,
    ),
  (command, record) => {
    if (
      (command === 'details' || command === 'preferences') &&
      record?.id &&
      state.can(command === 'preferences' ? Policy.NewslettersEditPreferences : '')
    )
      dialog.value = { id: record.id, mode: command };
    if (command === 'import' && state.can(Policy.NewslettersImport))
      dialog.value = { mode: 'import' };
    if (command === 'export')
      void state.run(
        Policy.Newsletters,
        async options => {
          const token = requireDownloadToken(await service.getDownloadToken(options));
          return service.getCsvResponses({ ...filters.value, token }, options);
        },
        blob => browser.downloadBlob(blob, 'newsletter-records.csv'),
      );
  },
);
function apply() {
  filters.value = {
    emailAddress: draft.emailAddress.trim() || undefined,
    source: draft.source.trim() || undefined,
    preference: draft.preference || undefined,
  };
  state.list.get();
}
function clear() {
  Object.assign(draft, { emailAddress: '', source: '', preference: '' });
  apply();
}
function loadPreferences() {
  void state.run(
    '',
    options => service.getNewsletterPreferences(options),
    value => {
      preferences.value = value;
    },
  );
}
watch(
  state.context,
  () => {
    dialog.value = undefined;
    preferences.value = [];
    clear();
    loadPreferences();
  },
  { flush: 'sync' },
);
onMounted(loadPreferences);
</script>
<style scoped>
.abp-cms-newsletter-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: end;
  width: 100%;
}
.abp-cms-newsletter-filters :deep(.abp-cms-filter-field) {
  flex: 1 1 10rem;
  margin: 0 !important;
}
</style>

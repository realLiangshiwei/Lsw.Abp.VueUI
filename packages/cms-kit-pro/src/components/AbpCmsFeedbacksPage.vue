<template>
  <AbpCmsList :state="state" title="CmsKit::PageFeedbacks" :searchable="false" @refresh="loadTypes">
    <template #filters>
      <form class="abp-cms-feedback-filters" @submit.prevent="apply">
        <div class="abp-cms-main-filters">
          <AbpFormField class="abp-cms-filter-field" :label="$t('CmsKit::Url')">
            <template #default="field"><AbpInput :id="field.id" v-model="draft.url" /></template>
          </AbpFormField>
          <AbpFormField
            v-for="[key, label] in booleanFields.slice(0, 2)"
            :key="key"
            class="abp-cms-filter-field"
            :label="$t(label)"
          >
            <template #default="field">
              <AbpSelect :id="field.id" v-model="draft[key]" :options="booleanOptions" clearable />
            </template>
          </AbpFormField>
          <div class="abp-cms-filter-actions">
            <AbpButton type="submit" icon-class="bi bi-search">{{ $t('AbpUi::Search') }}</AbpButton>
            <AbpButton variant="secondary" class="abp-cms-secondary-action" @click="clear">{{
              $t('AbpUi::Clear')
            }}</AbpButton>
            <AbpButton
              variant="secondary"
              class="abp-cms-secondary-action"
              :aria-expanded="expanded"
              :aria-controls="advancedId"
              @click="expanded = !expanded"
            >
              {{ $t(expanded ? '::CmsKitProUi:LessFilters' : '::CmsKitProUi:MoreFilters')
              }}<span v-if="advancedCount"> ({{ advancedCount }})</span>
            </AbpButton>
          </div>
        </div>
        <div v-if="expanded" :id="advancedId" class="abp-cms-advanced-filters">
          <AbpFormField class="abp-cms-filter-field" :label="$t('CmsKit::EntityType')">
            <template #default="field"
              ><AbpSelect
                :id="field.id"
                v-model="draft.entityType"
                :options="entityOptions"
                clearable
                searchable
            /></template>
          </AbpFormField>
          <AbpFormField class="abp-cms-filter-field" :label="$t('CmsKit::EntityId')">
            <template #default="field"
              ><AbpInput :id="field.id" v-model="draft.entityId"
            /></template>
          </AbpFormField>
          <AbpFormField
            v-for="[key, label] in booleanFields.slice(2)"
            :key="key"
            class="abp-cms-filter-field"
            :label="$t(label)"
          >
            <template #default="field"
              ><AbpSelect :id="field.id" v-model="draft[key]" :options="booleanOptions" clearable
            /></template>
          </AbpFormField>
        </div>
      </form>
    </template>
  </AbpCmsList>
  <AbpReplaceable
    v-if="dialog?.mode === 'settings'"
    :replaceable-key="Keys.PageFeedbackSettings"
    @close="dialog = undefined"
  >
    <AbpCmsFeedbackMailDialog @close="dialog = undefined" />
  </AbpReplaceable>
  <AbpCmsFeedbackDialog
    v-else-if="dialog?.id"
    :id="dialog.id"
    :readonly="dialog.mode === 'details'"
    @close="dialog = undefined"
    @saved="state.list.getWithoutPageReset"
  />
</template>
<script setup lang="ts">
import { AbpReplaceable, inject, useLocalization, WindowService } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import {
  PageFeedbackAdminService,
  type GetPageFeedbackListInput,
} from '@lsw-abpvue/cms-kit-pro/proxy';
import { AbpButton, AbpFormField, AbpInput, AbpSelect } from '@lsw-abpvue/theme-shared';
import { computed, onMounted, reactive, ref, shallowRef, useId, watch } from 'vue';
import { CmsKitProAdminComponents as Keys } from '../enums/components.js';
import { useCmsList } from '../utils/use-cms-list.js';
import AbpCmsList from './AbpCmsList.vue';
import AbpCmsFeedbackDialog from './AbpCmsFeedbackDialog.vue';
import AbpCmsFeedbackMailDialog from './AbpCmsFeedbackMailDialog.vue';
const service = inject(PageFeedbackAdminService);
const browser = inject(WindowService);
const localization = useLocalization();
const initial = {
  entityType: '',
  entityId: '',
  url: '',
  isHandled: 'all',
  isUseful: 'all',
  hasUserNote: 'all',
  hasAdminNote: 'all',
};
const draft = reactive({ ...initial });
const filters = shallowRef<GetPageFeedbackListInput>({});
const expanded = ref(false);
const advancedId = useId();
const advancedCount = computed(
  () =>
    ['entityType', 'entityId', 'hasUserNote', 'hasAdminNote'].filter(
      key => Reflect.get(filters.value, key) !== undefined,
    ).length,
);
const entityTypes = ref<string[]>([]);
const entityOptions = computed(() => entityTypes.value.map(value => ({ value, label: value })));
const booleanOptions = computed(() => [
  { value: 'all', label: localization.t('::CmsKitProUi:All') },
  { value: 'true', label: localization.t('AbpUi::Yes') },
  { value: 'false', label: localization.t('AbpUi::No') },
]);
const booleanFields = [
  ['isHandled', 'CmsKit::IsHandled'],
  ['isUseful', 'CmsKit::IsUseful'],
  ['hasUserNote', '::CmsKitProUi:HasUserNote'],
  ['hasAdminNote', '::CmsKitProUi:HasAdminNote'],
] as const;
const dialog = shallowRef<{ mode: 'details' | 'edit' | 'settings'; id?: string | undefined }>();
const state = useCmsList(
  Keys.PageFeedbackList,
  'feedbacks',
  (query, options) => service.getList({ ...query, ...filters.value }, options),
  (command, record) => {
    if (
      (command === 'details' || command === 'edit') &&
      record?.id &&
      state.can(command === 'edit' ? Policy.PageFeedbacksUpdate : '')
    )
      dialog.value = { id: record.id, mode: command };
    if (command === 'settings' && state.can(Policy.PageFeedbacksSettings))
      dialog.value = { mode: 'settings' };
    if (command === 'export')
      void state.run(
        Policy.PageFeedbacksExport,
        options => service.getListAsExcelFile(filters.value, options),
        blob => browser.downloadBlob(blob, 'page-feedbacks.xlsx'),
      );
    if (command === 'delete' && record?.id)
      void state.remove(
        Policy.PageFeedbacksDelete,
        'CmsKit::PageFeedbackDeletionConfirmationMessage',
        options => service.delete(record.id ?? '', options),
        state.list.getWithoutPageReset,
      );
  },
);
function apply() {
  const tri = (value: unknown) => (value === 'true' ? true : value === 'false' ? false : undefined);
  filters.value = {
    entityType: draft.entityType || undefined,
    entityId: draft.entityId.trim() || undefined,
    url: draft.url.trim() || undefined,
    isHandled: tri(draft.isHandled),
    isUseful: tri(draft.isUseful),
    hasUserNote: tri(draft.hasUserNote),
    hasAdminNote: tri(draft.hasAdminNote),
  };
  state.list.get();
}
function clear() {
  Object.assign(draft, initial);
  apply();
}
function loadTypes() {
  void state.run(
    '',
    options => service.getEntityTypes(options),
    value => {
      entityTypes.value = value;
    },
  );
}
watch(
  state.context,
  () => {
    dialog.value = undefined;
    entityTypes.value = [];
    expanded.value = false;
    clear();
    loadTypes();
  },
  { flush: 'sync' },
);
onMounted(loadTypes);
</script>
<style scoped>
.abp-cms-feedback-filters {
  width: 100%;
}
.abp-cms-main-filters,
.abp-cms-advanced-filters {
  display: grid;
  grid-template-columns: minmax(140px, 1.7fr) repeat(2, minmax(100px, 1fr)) auto;
  gap: 0.75rem;
  align-items: end;
}
.abp-cms-advanced-filters {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid var(--bs-border-color, #e2e8f0);
  margin-top: 1rem;
  padding-top: 1rem;
}
.abp-cms-feedback-filters :deep(.abp-cms-filter-field) {
  margin: 0 !important;
}
.abp-cms-filter-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
@media (max-width: 1100px) {
  .abp-cms-main-filters,
  .abp-cms-advanced-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 500px) {
  .abp-cms-main-filters,
  .abp-cms-advanced-filters {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

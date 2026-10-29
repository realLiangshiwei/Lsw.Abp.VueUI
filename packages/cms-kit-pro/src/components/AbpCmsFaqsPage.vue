<template>
  <AbpCmsList :state="state" title="CmsKit::Faqs" :searchable="false" @refresh="loadGroups">
    <template #filters>
      <div class="abp-cms-faq-filters">
        <AbpInput
          v-model="state.list.filter.value"
          type="search"
          class="abp-cms-section-search"
          :placeholder="$t('AbpUi::Search')"
          :aria-label="$t('AbpUi::Search')"
        />
        <div class="abp-cms-group-filter">
          <label :for="groupControlId">{{ $t('::CmsKitProUi:Groups') }}</label>
          <div class="abp-cms-group-select">
            <AbpSelect
              :id="groupControlId"
              :model-value="groupId || 'all'"
              :options="groupOptions"
              searchable
              @update:model-value="select"
            >
              <template #option="{ option }">
                <span class="abp-cms-group-option" :title="option.label">{{ option.label }}</span>
              </template>
            </AbpSelect>
          </div>
        </div>
        <div class="abp-cms-group-actions" role="group" :aria-label="$t('::CmsKitProUi:Groups')">
          <AbpButton
            v-if="state.can(Policy.FaqsCreate)"
            variant="secondary"
            class="abp-cms-secondary-action"
            icon-class="bi bi-plus-lg"
            @click="groupDialog = { id: undefined }"
            >{{ $t('::CmsKitProUi:CreateGroup') }}</AbpButton
          >
          <AbpButton
            v-if="groupId && state.can(Policy.FaqsUpdate)"
            variant="secondary"
            class="abp-cms-secondary-action"
            icon-class="bi bi-pencil"
            :aria-label="$t('::CmsKitProUi:EditGroup')"
            :title="$t('::CmsKitProUi:EditGroup')"
            @click="groupDialog = { id: groupId }"
          />
          <AbpButton
            v-if="groupId && state.can(Policy.FaqsDelete)"
            variant="secondary"
            class="abp-cms-secondary-action abp-cms-group-delete"
            icon-class="bi bi-trash"
            :aria-label="$t('AbpUi::Delete')"
            :title="$t('AbpUi::Delete')"
            :disabled="state.busy.value"
            @click="removeGroup"
          />
        </div>
      </div>
    </template>
  </AbpCmsList>
  <AbpReplaceable
    v-if="sectionDialog"
    :id="sectionDialog.id"
    :key="sectionDialog.id ?? 'create'"
    :replaceable-key="Keys.FaqSectionModal"
    :group-id="groupId"
    @close="sectionDialog = undefined"
    @saved="reload"
  >
    <AbpCmsFaqDialog
      :id="sectionDialog.id"
      :group-id="groupId"
      kind="section"
      @close="sectionDialog = undefined"
      @saved="reload"
    />
  </AbpReplaceable>
  <AbpCmsFaqGroupDialog
    v-if="groupDialog"
    :id="groupDialog.id"
    @close="groupDialog = undefined"
    @saved="reload"
  />
</template>
<script setup lang="ts">
import { AbpReplaceable, inject, useLocalization } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import {
  FaqGroupAdminService,
  FaqSectionAdminService,
  type FaqGroupWithSectionCountDto,
} from '@lsw-abpvue/cms-kit-pro/proxy';
import { AbpButton, AbpInput, AbpSelect } from '@lsw-abpvue/theme-shared';
import { computed, onMounted, ref, shallowRef, useId, watch } from 'vue';
import { useRouter } from 'vue-router';
import { CmsKitProAdminComponents as Keys } from '../enums/components.js';
import { useCmsList } from '../utils/use-cms-list.js';
import AbpCmsList from './AbpCmsList.vue';
import AbpCmsFaqDialog from './AbpCmsFaqDialog.vue';
import AbpCmsFaqGroupDialog from './AbpCmsFaqGroupDialog.vue';
const service = inject(FaqSectionAdminService);
const groupService = inject(FaqGroupAdminService);
const router = useRouter();
const groups = shallowRef<FaqGroupWithSectionCountDto[]>([]);
const groupId = ref('');
const groupControlId = useId();
const localization = useLocalization();
const groupOptions = computed(() => [
  { value: 'all', label: localization.t('::CmsKitProUi:All') },
  ...groups.value.map(group => ({
    value: group.id ?? '',
    label: `${group.name ?? ''} (${group.sectionCount ?? 0})`,
  })),
]);
const sectionDialog = shallowRef<{ id?: string | undefined }>();
const groupDialog = shallowRef<{ id?: string | undefined }>();
const state = useCmsList(
  Keys.FaqSectionList,
  'faqs',
  (query, options) => service.getList({ ...query, groupId: groupId.value || undefined }, options),
  (command, record) => {
    if (command === 'create' && state.can(Policy.FaqsCreate)) sectionDialog.value = {};
    if (command === 'edit' && record?.id && state.can(Policy.FaqsUpdate))
      sectionDialog.value = { id: record.id };
    if (command === 'questions' && record?.id && state.can())
      void router.push({ path: '/cms/faqs/questions', query: { sectionId: record.id } });
    if (command === 'delete' && record?.id)
      void state.remove(
        Policy.FaqsDelete,
        'CmsKit::GenericDeletionConfirmationMessage',
        options => service.delete(record.id ?? '', options),
        reload,
        state.items.value.find(item => item.id === record.id)?.name,
      );
  },
);
function select(id: unknown) {
  groupId.value = typeof id === 'string' && id !== 'all' ? id : '';
  state.list.get();
}
async function loadGroups() {
  await state.run(
    '',
    options => groupService.getAll(options),
    value => {
      groups.value = value;
      if (groupId.value && !value.some(group => group.id === groupId.value)) select('');
    },
  );
}
function reload() {
  state.list.getWithoutPageReset();
  void loadGroups();
}
function removeGroup() {
  void state.remove(
    Policy.FaqsDelete,
    '::CmsKitProUi:FaqGroupDeletionConfirmationMessage',
    options => groupService.delete(groupId.value, options),
    () => {
      groupId.value = '';
      reload();
    },
    groups.value.find(group => group.id === groupId.value)?.name,
  );
}
watch(
  state.context,
  () => {
    groups.value = [];
    groupId.value = '';
    groupDialog.value = undefined;
    sectionDialog.value = undefined;
    void loadGroups();
  },
  { flush: 'sync' },
);
onMounted(loadGroups);
</script>
<style scoped>
.abp-cms-faq-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  width: 100%;
}
.abp-cms-section-search {
  flex: 1 1 14rem;
  min-width: 0;
}
.abp-cms-group-filter {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1 1 16rem;
  min-width: 0;
}
.abp-cms-group-filter label {
  color: var(--bs-secondary-color, #64748b);
  white-space: nowrap;
}
.abp-cms-group-select {
  flex: 1;
  min-width: 0;
}
.abp-cms-group-option {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-inline-size: min(24rem, calc(100vw - 5rem));
}
.abp-cms-group-actions {
  display: flex;
  gap: 0.5rem;
}
.abp-cms-group-delete {
  color: var(--bs-danger, #c53949);
}
</style>

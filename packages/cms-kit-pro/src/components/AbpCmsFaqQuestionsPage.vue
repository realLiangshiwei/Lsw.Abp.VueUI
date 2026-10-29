<template>
  <AbpCmsList
    :state="state"
    title="CmsKit::ManageQuestions"
    :heading="sectionName"
    @refresh="loadSection"
  >
    <template #context>
      <RouterLink to="/cms/faqs" class="abp-cms-back"
        ><i class="bi bi-arrow-left" aria-hidden="true" /> {{ $t('CmsKit::Faqs')
        }}<span v-if="sectionName"> / {{ sectionName }}</span></RouterLink
      >
    </template>
  </AbpCmsList>
  <AbpReplaceable
    v-if="dialog"
    :id="dialog.id"
    :replaceable-key="Keys.FaqQuestionModal"
    :section-id="sectionId"
    @close="dialog = undefined"
    @saved="state.list.getWithoutPageReset"
  >
    <AbpCmsFaqDialog
      :id="dialog.id"
      :section-id="sectionId"
      kind="question"
      @close="dialog = undefined"
      @saved="state.list.getWithoutPageReset"
    />
  </AbpReplaceable>
</template>
<script setup lang="ts">
import { AbpReplaceable, inject } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import { FaqQuestionAdminService, FaqSectionAdminService } from '@lsw-abpvue/cms-kit-pro/proxy';
import { computed, onMounted, ref, shallowRef, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { CmsKitProAdminComponents as Keys } from '../enums/components.js';
import { useCmsList } from '../utils/use-cms-list.js';
import AbpCmsList from './AbpCmsList.vue';
import AbpCmsFaqDialog from './AbpCmsFaqDialog.vue';
const route = useRoute();
const sectionId = computed(() => String(route.query.sectionId ?? ''));
const sectionName = ref('');
const service = inject(FaqQuestionAdminService);
const sections = inject(FaqSectionAdminService);
const dialog = shallowRef<{ id?: string | undefined }>();
const state = useCmsList(
  Keys.FaqQuestionList,
  'faqs',
  (query, options) => service.getList({ ...query, sectionId: sectionId.value }, options),
  (command, record) => {
    if (command === 'create' && state.can(Policy.FaqsCreate)) dialog.value = {};
    if (command === 'edit' && record?.id && state.can(Policy.FaqsUpdate))
      dialog.value = { id: record.id };
    if (command === 'delete' && record?.id)
      void state.remove(
        Policy.FaqsDelete,
        'CmsKit::GenericDeletionConfirmationMessage',
        options => service.delete(record.id ?? '', options),
        state.list.getWithoutPageReset,
        state.items.value.find(item => item.id === record.id)?.title,
      );
    if ((command === 'up' || command === 'down') && record?.id)
      void state.run(
        Policy.FaqsUpdate,
        options =>
          command === 'up'
            ? service.moveUp(record.id ?? '', options)
            : service.moveDown(record.id ?? '', options),
        () => state.list.getWithoutPageReset(),
        true,
      );
  },
);
function loadSection() {
  void state.run(
    '',
    options => sections.get(sectionId.value, options),
    value => {
      sectionName.value = value.name ?? '';
    },
  );
}
watch(
  [state.context, sectionId],
  () => {
    dialog.value = undefined;
    sectionName.value = '';
    state.invalidate();
    state.list.get();
    loadSection();
  },
  { flush: 'sync' },
);
onMounted(loadSection);
</script>
<style scoped>
.abp-cms-back {
  display: inline-flex;
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 1.5rem;
  text-decoration: none;
  color: var(--bs-secondary-color, #64748b);
}
</style>

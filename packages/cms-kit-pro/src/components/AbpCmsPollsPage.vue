<template>
  <AbpCmsList :state="state" title="CmsKit::Polls" />
  <AbpReplaceable
    v-if="dialog"
    :id="dialog.id"
    :key="`${dialog.mode}:${dialog.id ?? 'create'}`"
    :replaceable-key="Keys.PollModal"
    :mode="dialog.mode"
    @close="dialog = undefined"
    @saved="state.list.getWithoutPageReset"
  >
    <AbpCmsPollDialog
      :id="dialog.id"
      :mode="dialog.mode"
      @close="dialog = undefined"
      @saved="state.list.getWithoutPageReset"
    />
  </AbpReplaceable>
</template>
<script setup lang="ts">
import { AbpReplaceable, inject } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import { PollAdminService } from '@lsw-abpvue/cms-kit-pro/proxy';
import { shallowRef, watch } from 'vue';
import { CmsKitProAdminComponents as Keys } from '../enums/components.js';
import { useCmsList } from '../utils/use-cms-list.js';
import AbpCmsList from './AbpCmsList.vue';
import AbpCmsPollDialog from './AbpCmsPollDialog.vue';
const service = inject(PollAdminService);
const dialog = shallowRef<{ id?: string | undefined; mode: 'edit' | 'results' }>();
const state = useCmsList(
  Keys.PollList,
  'polls',
  (query, options) => service.getList(query, options),
  (command, record) => {
    if (command === 'create' && state.can(Policy.PollsCreate)) dialog.value = { mode: 'edit' };
    if (command === 'edit' && record?.id && state.can(Policy.PollsUpdate))
      dialog.value = { id: record.id, mode: 'edit' };
    if (command === 'results' && record?.id && state.can())
      dialog.value = { id: record.id, mode: 'results' };
    if (command === 'delete' && record?.id)
      void state.remove(
        Policy.PollsDelete,
        'CmsKit::PollDeletionConfirmationMessage',
        options => service.delete(record.id ?? '', options),
        state.list.getWithoutPageReset,
      );
  },
);
watch(
  state.context,
  () => {
    dialog.value = undefined;
  },
  { flush: 'sync' },
);
</script>

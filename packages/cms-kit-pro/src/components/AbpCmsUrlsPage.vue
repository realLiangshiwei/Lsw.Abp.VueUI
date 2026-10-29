<template>
  <AbpCmsList :state="state" title="CmsKit::UrlForwarding" />
  <AbpReplaceable
    v-if="dialog"
    :id="dialog.id"
    :key="dialog.id ?? 'create'"
    :replaceable-key="Keys.ShortenedUrlModal"
    @close="dialog = undefined"
    @saved="state.list.getWithoutPageReset"
  >
    <AbpCmsUrlDialog
      :id="dialog.id"
      @close="dialog = undefined"
      @saved="state.list.getWithoutPageReset"
    />
  </AbpReplaceable>
</template>
<script setup lang="ts">
import { AbpReplaceable, inject } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import { UrlShortingAdminService } from '@lsw-abpvue/cms-kit-pro/proxy';
import { shallowRef, watch } from 'vue';
import { CmsKitProAdminComponents as Keys } from '../enums/components.js';
import { useCmsList } from '../utils/use-cms-list.js';
import AbpCmsList from './AbpCmsList.vue';
import AbpCmsUrlDialog from './AbpCmsUrlDialog.vue';
const service = inject(UrlShortingAdminService);
const dialog = shallowRef<{ id?: string | undefined }>();
const state = useCmsList(
  Keys.ShortenedUrlList,
  'urls',
  ({ filter, ...query }, options) =>
    service.getList({ ...query, shortenedUrlFilter: filter }, options),
  (command, record) => {
    if (command === 'create' && state.can(Policy.UrlShortingCreate)) dialog.value = {};
    if (command === 'edit' && record?.id && state.can(Policy.UrlShortingUpdate))
      dialog.value = { id: record.id };
    if (command === 'delete' && record?.id)
      void state.remove(
        Policy.UrlShortingDelete,
        'CmsKit::ForwardedUrlDeletionConfirmationMessage',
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

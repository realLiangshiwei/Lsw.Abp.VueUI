<template>
  <section class="abp-cms-settings">
    <AbpTabList
      v-model="selected"
      :items="tabs"
      orientation="horizontal"
      :aria-label="$t('CmsKit::Settings:Menu:CmsKitPro')"
    />
    <KeepAlive
      ><AbpCmsSettingsForm
        v-if="selected"
        :key="selected"
        :kind="selected === 'contact' ? 'contact' : 'feedbacks'"
    /></KeepAlive>
  </section>
</template>
<script setup lang="ts">
import { AbpTabList } from '@lsw-abpvue/components';
import { inject, usePermission } from '@lsw-abpvue/core';
import {
  CMS_KIT_PRO_FEATURES,
  CmsKitProAdminPolicyNames as Policy,
} from '@lsw-abpvue/cms-kit-pro/common';
import { computed, ref, watch } from 'vue';
import AbpCmsSettingsForm from './AbpCmsSettingsForm.vue';
const features = inject(CMS_KIT_PRO_FEATURES);
const permission = usePermission();
const selected = ref('');
const tabs = computed(() => [
  ...(features.value.contact && permission.isGranted(Policy.ContactSettings)
    ? [{ name: 'contact', text: 'CmsKit::CmsKitPro:Contact', iconClass: 'bi bi-envelope' }]
    : []),
  ...(features.value.feedbacks && permission.isGranted(Policy.PageFeedbacksSettingManagement)
    ? [
        {
          name: 'feedbacks',
          text: '::CmsKitProUi:PageFeedback',
          iconClass: 'bi bi-chat-square-text',
        },
      ]
    : []),
]);
watch(
  tabs,
  value => {
    if (!value.some(tab => tab.name === selected.value)) selected.value = value[0]?.name ?? '';
  },
  { immediate: true },
);
</script>
<style scoped>
.abp-cms-settings {
  max-width: 56rem;
}
</style>

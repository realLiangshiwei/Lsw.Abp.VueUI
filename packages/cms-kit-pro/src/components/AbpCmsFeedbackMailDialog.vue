<template>
  <AbpCmsDialog
    v-model:visible="visible"
    :state="state"
    title="CmsKit::MailSettings"
    :ready="ready"
    :dirty="dirty"
    @refresh="load"
    @save="save"
  >
    <p>{{ $t('CmsKit::EmailAddresses:Info') }}</p>
    <AbpFormField
      v-for="(setting, index) in settings"
      :key="setting.entityType || index"
      :label="setting.entityType || $t('CmsKit::EmailAddresses')"
      ><template #default="field"
        ><AbpInput
          :id="field.id"
          v-model="setting.emailAddresses"
          :placeholder="$t('CmsKit::PageFeedback:Settings:EmailAddresses:Placeholder')"
        />
        <p v-if="!setting.entityType" class="abp-cms-mail-help">
          {{ $t('CmsKit::FallBackEmailAddressInfo') }}
        </p></template
      ></AbpFormField
    >
    <ul v-if="validationErrors.length" role="alert">
      <li v-for="message in validationErrors" :key="message">{{ message }}</li>
    </ul>
  </AbpCmsDialog>
</template>
<script setup lang="ts">
import { inject } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import {
  PageFeedbackAdminService,
  type UpdatePageFeedbackSettingDto,
} from '@lsw-abpvue/cms-kit-pro/proxy';
import { AbpFormField, AbpInput, useServerValidation } from '@lsw-abpvue/theme-shared';
import { computed, onMounted, ref, watch } from 'vue';
import { useCmsKitPro } from '../utils/use-cms-kit-pro.js';
import AbpCmsDialog from './AbpCmsDialog.vue';
const emit = defineEmits<{ close: [] }>();
const service = inject(PageFeedbackAdminService);
const state = useCmsKitPro('feedbacks');
const visible = ref(true);
const ready = ref(false);
const settings = ref<UpdatePageFeedbackSettingDto[]>([]);
const initial = ref('[]');
const dirty = computed(() => JSON.stringify(settings.value) !== initial.value);
const validationErrors = ref<string[]>([]);
useServerValidation({
  setServerErrors: errors => {
    validationErrors.value = (errors ?? []).map(error => error.message);
  },
});
async function load() {
  await state.run(
    Policy.PageFeedbacksSettings,
    async options => ({
      settings: await service.getSettings(options),
      types: await service.getEntityTypes(options),
    }),
    value => {
      const types = new Set([
        '',
        ...value.types,
        ...value.settings.map(item => item.entityType ?? ''),
      ]);
      settings.value = [...types].map(entityType => {
        const current = value.settings.find(item => (item.entityType ?? '') === entityType);
        return { id: current?.id, entityType, emailAddresses: current?.emailAddresses ?? '' };
      });
      initial.value = JSON.stringify(settings.value);
      validationErrors.value = [];
      ready.value = true;
    },
  );
}
async function save() {
  await state.run(
    Policy.PageFeedbacksSettings,
    options =>
      service.updateSettings(
        {
          settings: settings.value.map(setting => ({
            ...setting,
            entityType: setting.entityType || undefined,
          })),
        },
        options,
      ),
    () => {
      state.toaster.success('AbpUi::SavedSuccessfully');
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
.abp-cms-mail-help {
  color: var(--bs-secondary-color, #64748b);
  font-size: 0.85rem;
  margin-top: 0.5rem;
}
</style>

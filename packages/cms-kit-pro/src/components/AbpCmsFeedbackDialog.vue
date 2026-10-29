<template>
  <AbpCmsDialog
    v-model:visible="visible"
    :state="state"
    title="::CmsKitProUi:PageFeedback"
    :ready="!!record"
    :readonly="readonly"
    :dirty="form.dirty"
    @refresh="load"
    @save="save"
  >
    <template v-if="record">
      <dl class="abp-cms-feedback-details">
        <dt>{{ $t('CmsKit::Url') }}</dt>
        <dd>{{ record.url }}</dd>
        <dt>{{ $t('CmsKit::EntityType') }}</dt>
        <dd>{{ record.entityType }}</dd>
        <dt>{{ $t('CmsKit::EntityId') }}</dt>
        <dd>{{ record.entityId }}</dd>
        <dt>{{ $t('CmsKit::IsUseful') }}</dt>
        <dd>{{ $t(record.isUseful ? 'AbpUi::Yes' : 'AbpUi::No') }}</dd>
        <dt>{{ $t('::CmsKitProUi:UserNote') }}</dt>
        <dd class="abp-cms-note">{{ record.userNote }}</dd>
      </dl>
      <template v-if="readonly">
        <p>
          {{ $t('CmsKit::IsHandled') }}: {{ $t(record.isHandled ? 'AbpUi::Yes' : 'AbpUi::No') }}
        </p>
        <h3>{{ $t('::CmsKitProUi:AdminNote') }}</h3>
        <p class="abp-cms-note">{{ record.adminNote }}</p>
      </template>
      <template v-else>
        <AbpToggle
          v-model="form.controls.isHandled.value"
          :label="$t('CmsKit::IsHandled')"
          variant="switch"
        />
        <AbpFormField
          :label="$t('::CmsKitProUi:AdminNote')"
          :errors="form.controls.adminNote.errors.map(error => $t(error.key, ...error.params))"
          ><template #default="field"
            ><AbpInput
              :id="field.id"
              v-model="form.controls.adminNote.value"
              type="textarea"
              :rows="5"
              :invalid="field.invalid"
              :aria-describedby="field.describedBy" /></template
        ></AbpFormField>
        <ul v-if="form.unmatchedServerErrors.length" role="alert">
          <li v-for="error in form.unmatchedServerErrors" :key="error">{{ error }}</li>
        </ul>
      </template>
    </template>
  </AbpCmsDialog>
</template>
<script setup lang="ts">
import { inject } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import { PageFeedbackAdminService, type PageFeedbackDto } from '@lsw-abpvue/cms-kit-pro/proxy';
import {
  AbpFormField,
  AbpInput,
  AbpToggle,
  useAbpForm,
  useServerValidation,
} from '@lsw-abpvue/theme-shared';
import { onMounted, ref, shallowRef, watch } from 'vue';
import { useCmsKitPro } from '../utils/use-cms-kit-pro.js';
import AbpCmsDialog from './AbpCmsDialog.vue';
const props = defineProps<{ id: string; readonly?: boolean | undefined }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const service = inject(PageFeedbackAdminService);
const state = useCmsKitPro('feedbacks');
const visible = ref(true);
const record = shallowRef<PageFeedbackDto>();
const form = useAbpForm({ isHandled: { value: false }, adminNote: { value: '' } });
useServerValidation(form);
async function load() {
  await state.run(
    props.readonly ? '' : Policy.PageFeedbacksUpdate,
    options => service.get(props.id, options),
    value => {
      record.value = value;
      form.reset({ isHandled: value.isHandled, adminNote: value.adminNote ?? '' });
    },
  );
}
async function save() {
  if (props.readonly || !form.validate()) return;
  await state.run(
    Policy.PageFeedbacksUpdate,
    options => service.update(props.id, form.value, options),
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
.abp-cms-feedback-details {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.6rem 1.5rem;
  overflow-wrap: anywhere;
}
.abp-cms-feedback-details dt {
  color: var(--bs-secondary-color, #64748b);
  font-weight: 500;
}
.abp-cms-note {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
h3 {
  font-size: 1rem;
}
</style>

<template>
  <AbpCmsDialog
    v-model:visible="visible"
    :state="state"
    :title="id ? '::CmsKitProUi:EditGroup' : '::CmsKitProUi:CreateGroup'"
    :ready="ready"
    :dirty="form.dirty"
    size="md"
    @refresh="load"
    @save="save"
  >
    <AbpFormField
      :label="$t('::CmsKitProUi:GroupName')"
      required
      :errors="form.controls.name.touched ? messagesOf(form.controls.name.errors) : []"
      ><template #default="field"
        ><AbpInput
          :id="field.id"
          v-model="form.controls.name.value"
          :invalid="field.invalid"
          :aria-describedby="field.describedBy"
          @blur="form.controls.name.markAsTouched()" /></template
    ></AbpFormField>
  </AbpCmsDialog>
</template>
<script setup lang="ts">
import { inject } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import { FaqGroupAdminService, createFaqGroupDtoValidators } from '@lsw-abpvue/cms-kit-pro/proxy';
import {
  AbpFormField,
  AbpInput,
  useAbpForm,
  useServerValidation,
  useValidationMessages,
} from '@lsw-abpvue/theme-shared';
import { onMounted, ref, watch } from 'vue';
import { useCmsKitPro } from '../utils/use-cms-kit-pro.js';
import AbpCmsDialog from './AbpCmsDialog.vue';
const props = defineProps<{ id?: string | undefined }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const service = inject(FaqGroupAdminService);
const state = useCmsKitPro('faqs');
const visible = ref(true);
const ready = ref(false);
const form = useAbpForm({ name: { value: '', validators: createFaqGroupDtoValidators.name } });
const messagesOf = useValidationMessages();
useServerValidation(form);
const policy = props.id ? Policy.FaqsUpdate : Policy.FaqsCreate;
let extraProperties: Record<string, unknown> | undefined;
async function load() {
  if (state.unknown.value && !props.id) {
    emit('saved');
    emit('close');
    return;
  }
  if (!props.id) {
    form.reset({ name: '' });
    ready.value = true;
    state.unknown.value = false;
    return;
  }
  await state.run(
    policy,
    options => service.get(props.id ?? '', options),
    value => {
      form.reset({ name: value.name ?? '' });
      extraProperties = value.extraProperties;
      ready.value = true;
    },
  );
}
async function save() {
  form.controls.name.value = form.value.name.trim();
  if (!form.validate()) return;
  await state.run(
    policy,
    options =>
      props.id
        ? service.update(props.id, { name: form.value.name.trim(), extraProperties }, options)
        : service.create({ name: form.value.name.trim() }, options),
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

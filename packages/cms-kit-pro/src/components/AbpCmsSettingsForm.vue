<template>
  <form v-if="state.allowed.value" class="abp-cms-settings-form" novalidate @submit.prevent="save">
    <h3>
      {{ $t(kind === 'contact' ? 'CmsKit::CmsKitPro:Contact' : '::CmsKitProUi:PageFeedback') }}
    </h3>
    <p v-if="state.busy.value && !ready" role="status">{{ $t('AbpUi::LoadingWithThreeDot') }}</p>
    <p v-if="state.readError.value || state.unknown.value" role="alert">
      {{ $t('AbpUi::ErrorLoadingDatatable') }}
      <AbpButton variant="secondary" :disabled="state.busy.value" @click="load">{{
        $t('AbpUi::Refresh')
      }}</AbpButton>
    </p>
    <fieldset
      v-if="ready"
      :disabled="state.busy.value || state.readError.value || state.unknown.value"
    >
      <AbpFormField
        v-if="kind === 'contact'"
        :label="$t('CmsKit::ReceiverEmailAddress')"
        required
        :errors="
          form.controls.receiverEmailAddress.touched
            ? messagesOf(form.controls.receiverEmailAddress.errors)
            : []
        "
        ><template #default="field"
          ><AbpInput
            :id="field.id"
            v-model="form.controls.receiverEmailAddress.value"
            type="email"
            :invalid="field.invalid"
            :aria-describedby="field.describedBy"
            @blur="form.controls.receiverEmailAddress.markAsTouched()" /></template
      ></AbpFormField>
      <template v-else>
        <div class="abp-cms-setting">
          <AbpToggle
            v-model="form.controls.isAutoHandled.value"
            variant="switch"
            :label="$t('::CmsKitProUi:AutoHandled')"
          />
          <p>{{ $t('::CmsKitProUi:AutoHandledDescription') }}</p>
        </div>
        <div class="abp-cms-setting">
          <AbpToggle
            v-model="form.controls.requireCommentsForNegativeFeedback.value"
            variant="switch"
            :label="$t('::CmsKitProUi:RequireCommentsForNegativeFeedback')"
          />
          <p>{{ $t('::CmsKitProUi:RequireCommentsForNegativeFeedbackDescription') }}</p>
        </div>
      </template>
      <ul v-if="form.unmatchedServerErrors.length" role="alert">
        <li v-for="message in form.unmatchedServerErrors" :key="message">{{ message }}</li>
      </ul>
      <AbpButton type="submit" :loading="state.busy.value" :disabled="!form.dirty">{{
        $t('AbpUi::Save')
      }}</AbpButton>
    </fieldset>
  </form>
</template>
<script setup lang="ts">
import { inject } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import { ContactSettingService, PageFeedbackSettingsService } from '@lsw-abpvue/cms-kit-pro/proxy';
import { useSettingDraft, useSettingTabRefresh } from '@lsw-abpvue/setting-management/config';
import {
  AbpButton,
  AbpFormField,
  AbpInput,
  AbpToggle,
  useAbpForm,
  useServerValidation,
  useValidationMessages,
  Validators,
} from '@lsw-abpvue/theme-shared';
import { onMounted, ref, watch } from 'vue';
import { useCmsKitPro } from '../utils/use-cms-kit-pro.js';
const props = defineProps<{ kind: 'contact' | 'feedbacks' }>();
const contact = inject(ContactSettingService);
const feedbacks = inject(PageFeedbackSettingsService);
const policy =
  props.kind === 'contact' ? Policy.ContactSettings : Policy.PageFeedbacksSettingManagement;
const state = useCmsKitPro(props.kind, policy);
const ready = ref(false);
const messagesOf = useValidationMessages();
const form = useAbpForm({
  receiverEmailAddress: {
    value: '',
    validators: props.kind === 'contact' ? [Validators.required(), Validators.email()] : [],
  },
  isAutoHandled: { value: false },
  requireCommentsForNegativeFeedback: { value: false },
});
useServerValidation(form);
useSettingDraft(() => state.allowed.value && form.dirty);
async function load() {
  await state.run(
    policy,
    async options =>
      props.kind === 'contact'
        ? { receiverEmailAddress: (await contact.get(options)).receiverEmailAddress ?? '' }
        : await feedbacks.get(options),
    value => {
      for (const [key, item] of Object.entries(value)) {
        const control = form.get(key);
        if (control && !control.dirty) control.reset(item);
      }
      ready.value = true;
    },
  );
}
async function save() {
  if (!form.validate()) return;
  const value = form.value;
  const saved = await state.run(
    policy,
    options =>
      props.kind === 'contact'
        ? contact.update({ receiverEmailAddress: value.receiverEmailAddress.trim() }, options)
        : feedbacks.update(
            {
              isAutoHandled: value.isAutoHandled,
              requireCommentsForNegativeFeedback: value.requireCommentsForNegativeFeedback,
            },
            options,
          ),
    () => {
      form.reset(value);
      state.toaster.success('AbpUi::SavedSuccessfully');
    },
    true,
  );
  if (saved)
    await state.run(
      policy,
      () => state.config.refreshAppState(),
      () => {},
    );
}
watch(
  state.context,
  () => {
    ready.value = false;
    form.reset({
      receiverEmailAddress: '',
      isAutoHandled: false,
      requireCommentsForNegativeFeedback: false,
    });
    void load();
  },
  { flush: 'sync' },
);
useSettingTabRefresh(load);
onMounted(load);
</script>
<style scoped>
.abp-cms-settings-form {
  padding-block: 1.5rem;
}
.abp-cms-settings-form h3 {
  font-size: 1.1rem;
  margin-bottom: 1.5rem;
}
.abp-cms-settings-form fieldset {
  border: 0;
  padding: 0;
}
.abp-cms-setting {
  padding-block: 1rem;
  margin-bottom: 1rem;
  border-bottom: 1px solid var(--bs-border-color, #e2e8f0);
}
.abp-cms-setting p {
  color: var(--bs-secondary-color, #64748b);
  font-size: 0.9rem;
  margin: 0.5rem 0 0;
}
</style>

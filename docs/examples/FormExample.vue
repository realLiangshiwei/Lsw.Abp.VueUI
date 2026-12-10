<template>
  <form @submit.prevent="save">
    <AbpFormField
      v-slot="{ id, describedBy, invalid }"
      :label="localization.t('AbpIdentity::DisplayName:Name')"
      :errors="messages"
      required
    >
      <AbpInput
        :id="id"
        v-model="form.controls.name.value"
        :aria-describedby="describedBy"
        :invalid="invalid"
        :disabled="!allowed || saving"
      />
    </AbpFormField>
    <p v-for="message in form.unmatchedServerErrors" :key="message" role="alert">
      {{ message }}
    </p>
    <AbpButton type="submit" :loading="saving" :disabled="!allowed">{{
      localization.t('AbpUi::Save')
    }}</AbpButton>
  </form>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  ConfigStateService,
  inject,
  PermissionService,
  RestService,
  useLocalization,
} from '@lsw-abpvue/core';
import {
  AbpButton,
  AbpFormField,
  AbpInput,
  useAbpForm,
  useServerValidation,
  useValidationMessages,
  Validators,
} from '@lsw-abpvue/theme-shared';

const rest = inject(RestService);
const config = inject(ConfigStateService);
const permission = inject(PermissionService);
const allowed = computed(
  () => config.snapshot().currentUser.isAuthenticated && permission.isGranted('AbpIdentity.Users'),
);
const context = computed(() =>
  JSON.stringify([
    config.snapshot().currentUser.id,
    config.snapshot().currentTenant.id,
    allowed.value,
  ]),
);
let request = new AbortController();
onBeforeUnmount(() => request.abort());
const localization = useLocalization();
const form = useAbpForm({
  name: { value: '', validators: [Validators.required(), Validators.maxLength(128)] },
});
useServerValidation(form);
const validationMessages = useValidationMessages();
const messages = computed(() =>
  form.controls.name.touched ? validationMessages(form.controls.name.errors) : [],
);
const saving = ref(false);
watch(
  context,
  () => {
    request.abort();
    request = new AbortController();
    saving.value = false;
    form.reset();
  },
  { flush: 'sync' },
);

async function save(): Promise<void> {
  if (!allowed.value || saving.value || !form.validate()) return;
  const own = request;
  saving.value = true;
  try {
    await rest.request<{ name: string; category: string; price: number }, unknown>(
      {
        method: 'POST',
        url: '/api/app/documentation-catalog',
        body: { ...form.value, category: 'fiction', price: 0 },
      },
      { signal: own.signal },
    );
    if (own.signal.aborted) return;
    form.reset();
  } catch {
    // Framework handlers report errors; keep the entered values for correction.
  } finally {
    if (own === request && !own.signal.aborted) saving.value = false;
  }
}
</script>

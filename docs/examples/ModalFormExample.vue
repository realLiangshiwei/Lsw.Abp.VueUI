<template>
  <AbpButton :disabled="!allowed" @click="open">{{ localization.t('AbpUi::New') }}</AbpButton>
  <AbpModal v-model:visible="visible" :busy="saving" :dirty="form.dirty" size="lg" centered>
    <template #header
      ><h2>{{ localization.t('BookStore::Books') }}</h2></template
    >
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
    <p v-for="message in form.unmatchedServerErrors" :key="message" role="alert">{{ message }}</p>
    <template #footer="{ close }">
      <AbpButton variant="secondary" :disabled="!allowed || saving" @click="close">
        {{ localization.t('AbpUi::Cancel') }}
      </AbpButton>
      <AbpButton :loading="saving" :disabled="!allowed" @click="save">{{
        localization.t('AbpUi::Save')
      }}</AbpButton>
    </template>
  </AbpModal>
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
  AbpModal,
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
const visible = ref(false);
const saving = ref(false);
const form = useAbpForm({ name: { value: '', validators: [Validators.required()] } });
useServerValidation(form);
const validationMessages = useValidationMessages();
const messages = computed(() =>
  form.controls.name.touched ? validationMessages(form.controls.name.errors) : [],
);
watch(
  context,
  () => {
    request.abort();
    request = new AbortController();
    saving.value = false;
    visible.value = false;
    form.reset();
  },
  { flush: 'sync' },
);

function open(): void {
  if (!allowed.value) return;
  form.reset();
  visible.value = true;
}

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
    visible.value = false;
    form.reset();
  } catch {
    // Global handlers display the failure; the dialog retains the entered values.
  } finally {
    if (own === request && !own.signal.aborted) saving.value = false;
  }
}
</script>

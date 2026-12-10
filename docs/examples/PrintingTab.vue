<template>
  <form @submit.prevent="save">
    <p v-if="refreshFailed" role="alert">
      Saved, but application configuration could not be refreshed.
      <AbpButton
        variant="secondary"
        size="sm"
        :disabled="refreshing || !allowed"
        @click="refreshConfiguration"
        >Retry refresh</AbpButton
      >
    </p>
    <p v-if="loading" role="status">Loading printing settings…</p>
    <p v-if="failed" role="alert">
      Settings could not be loaded. <button type="button" @click="load">Retry</button>
    </p>
    <AbpFormField
      v-slot="{ id, describedBy, invalid }"
      label="Default copies"
      :errors="errors"
      required
    >
      <AbpInput
        :id="id"
        v-model="form.controls.copies.value"
        type="number"
        :min="1"
        :max="20"
        :disabled="!allowed || !ready || loading || failed || saving || refreshing || refreshFailed"
        :invalid="invalid"
        :aria-describedby="describedBy"
      />
    </AbpFormField>
    <AbpButton
      type="submit"
      :loading="saving || refreshing"
      :disabled="!allowed || !ready || loading || failed || refreshFailed"
      >Save</AbpButton
    >
  </form>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ConfigStateService, inject, PermissionService, RestService } from '@lsw-abpvue/core';
import {
  AbpButton,
  AbpFormField,
  AbpInput,
  useAbpForm,
  useServerValidation,
  useToaster,
  useValidationMessages,
  Validators,
} from '@lsw-abpvue/theme-shared';

interface PrintingSettings {
  copies: number;
}
const rest = inject(RestService);
const config = inject(ConfigStateService);
const permission = inject(PermissionService);
const allowed = computed(
  () =>
    config.snapshot().currentUser.isAuthenticated &&
    Boolean(config.snapshot().currentUser.id) &&
    permission.isGranted('AbpIdentity.Users'),
);
const context = computed(() =>
  JSON.stringify([
    config.snapshot().currentUser.id,
    config.snapshot().currentTenant.id,
    allowed.value,
  ]),
);
const toaster = useToaster();
const form = useAbpForm<{ copies: number | null }>({
  copies: { value: 1, validators: [Validators.required(), Validators.range(1, 20)] },
});
useServerValidation(form);
const messages = useValidationMessages();
const errors = computed(() =>
  form.controls.copies.touched ? messages(form.controls.copies.errors) : [],
);
const ready = ref(false);
const loading = ref(false);
const failed = ref(false);
const saving = ref(false);
const refreshing = ref(false);
const refreshFailed = ref(false);
let controller = new AbortController();
onBeforeUnmount(() => controller.abort());
watch(
  context,
  () => {
    controller.abort();
    controller = new AbortController();
    form.reset({ copies: 1 });
    ready.value = false;
    loading.value = false;
    failed.value = false;
    saving.value = false;
    refreshing.value = false;
    refreshFailed.value = false;
    void load();
  },
  { flush: 'sync' },
);
onMounted(load);
function isCurrent(own: AbortController): boolean {
  return own === controller && !own.signal.aborted && allowed.value;
}
async function load(): Promise<void> {
  if (!allowed.value || loading.value || saving.value || refreshing.value) return;
  const own = controller;
  ready.value = false;
  loading.value = true;
  failed.value = false;
  try {
    const result = await rest.request<never, PrintingSettings>(
      { method: 'GET', url: '/api/app/printing-settings' },
      { signal: own.signal },
    );
    if (!isCurrent(own)) return;
    form.reset(result);
    ready.value = true;
  } catch {
    if (isCurrent(own)) failed.value = true;
  } finally {
    if (isCurrent(own)) loading.value = false;
  }
}
async function save(): Promise<void> {
  if (
    !allowed.value ||
    !ready.value ||
    saving.value ||
    loading.value ||
    failed.value ||
    refreshing.value ||
    refreshFailed.value ||
    !form.validate()
  )
    return;
  const copies = form.value.copies;
  if (copies === null) return;
  const input: PrintingSettings = { copies };
  const own = controller;
  saving.value = true;
  try {
    await rest.request<PrintingSettings, PrintingSettings>(
      { method: 'PUT', url: '/api/app/printing-settings', body: input },
      { signal: own.signal },
    );
    if (!isCurrent(own)) return;
    form.reset(input);
    const refreshed = await refreshCurrentConfiguration(own);
    if (refreshed && isCurrent(own)) toaster.success('AbpUi::SavedSuccessfully');
  } catch {
    /* Request handlers report errors; preserve the form. */
  } finally {
    if (isCurrent(own)) saving.value = false;
  }
}
async function refreshConfiguration(): Promise<void> {
  if (!refreshFailed.value || refreshing.value || !allowed.value || !ready.value) return;
  await refreshCurrentConfiguration(controller);
}
async function refreshCurrentConfiguration(own: AbortController): Promise<boolean> {
  if (!isCurrent(own) || refreshing.value) return false;
  refreshing.value = true;
  refreshFailed.value = false;
  try {
    await config.refreshAppState();
    return isCurrent(own);
  } catch {
    if (isCurrent(own)) refreshFailed.value = true;
    return false;
  } finally {
    if (isCurrent(own)) refreshing.value = false;
  }
}
</script>

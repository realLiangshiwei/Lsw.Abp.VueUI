<template>
  <AbpSpinner v-if="busy && !ready" />
  <p v-if="failed" role="alert">
    <template v-if="savedPending">{{ $t('AbpUi::SavedSuccessfully') }}. </template>
    {{ $t('AbpUi::ErrorLoadingDatatable') }}
    <AbpButton
      variant="secondary"
      :disabled="busy"
      @click="savedPending ? refreshConfiguration() : run(false)"
      >{{ $t('AbpUi::Refresh') }}</AbpButton
    >
  </p>
  <form v-if="ready" @submit.prevent="run(true)">
    <AbpToggle
      v-model="enabled"
      :disabled="busy || !allowed"
      :label="$t('Saas::DisplayName:Saas.EnableTenantBasedConnectionStringManagement')"
    />
    <p class="form-text">
      {{ $t('Saas::Description:Saas.EnableTenantBasedConnectionStringManagement') }}
    </p>
    <AbpButton type="submit" :loading="busy" :disabled="!allowed || failed">{{
      $t('AbpUi::Save')
    }}</AbpButton>
  </form>
</template>

<script setup lang="ts">
import { ConfigStateService, inject as injectAbp, usePermission } from '@lsw-abpvue/core';
import { SettingsService } from '@lsw-abpvue/saas/proxy';
import { useSettingDraft, useSettingTabRefresh } from '@lsw-abpvue/setting-management/config';
import { AbpButton, AbpSpinner, AbpToggle, useToaster } from '@lsw-abpvue/theme-shared';
import { computed, onScopeDispose, ref, watch } from 'vue';
import { SaasPolicyNames } from '../enums/policy-names.js';

const settings = injectAbp(SettingsService);
const config = injectAbp(ConfigStateService);
const permission = usePermission();
const toaster = useToaster();
const enabled = ref(false);
const baseline = ref(false);
const busy = ref(false);
const ready = ref(false);
const failed = ref(false);
const savedPending = ref(false);
const settingPolicy: string = SaasPolicyNames.SettingManagement;
const context = computed(
  () => `${config.snapshot().currentUser.id}:${config.snapshot().currentTenant.id}`,
);
const allowed = computed(
  () =>
    config.snapshot().currentUser.isAuthenticated &&
    !config.snapshot().currentTenant.id &&
    permission.isGranted(settingPolicy),
);
useSettingDraft(() => ready.value && enabled.value !== baseline.value);
useSettingTabRefresh(() => (savedPending.value ? refreshConfiguration() : run(false)));
let controller = new AbortController();
let revision = 0;
function reset() {
  revision++;
  controller.abort();
  controller = new AbortController();
  busy.value = false;
  ready.value = false;
  failed.value = false;
  savedPending.value = false;
}
async function run(write: boolean) {
  if (busy.value || !allowed.value || (write && (!ready.value || failed.value))) return;
  const own = ++revision;
  const retainDraft = !write && ready.value && enabled.value !== baseline.value;
  const previous = enabled.value;
  busy.value = true;
  failed.value = false;
  try {
    if (write) {
      await settings.update(
        { enableTenantBasedConnectionStringManagement: enabled.value },
        { signal: controller.signal },
      );
      if (own !== revision) return;
      baseline.value = enabled.value;
      savedPending.value = true;
      await config.refreshAppState();
      if (own === revision) {
        savedPending.value = false;
        toaster.success('AbpUi::SavedSuccessfully');
      }
    } else {
      const current = await settings.get({ signal: controller.signal });
      if (own !== revision) return;
      enabled.value = current.enableTenantBasedConnectionStringManagement ?? false;
      baseline.value = enabled.value;
      if (retainDraft) enabled.value = previous;
      ready.value = true;
    }
  } catch {
    // The transport reports errors; a failed write is reconciled by reading the current setting.
    if (own === revision) {
      failed.value = true;
      if (!write && !retainDraft) ready.value = false;
    }
  } finally {
    if (own === revision) busy.value = false;
  }
}
async function refreshConfiguration(): Promise<void> {
  if (busy.value || !savedPending.value) return;
  const own = revision;
  busy.value = true;
  try {
    await config.refreshAppState();
    if (own === revision) {
      savedPending.value = false;
      failed.value = false;
    }
  } catch {
    if (own === revision) failed.value = true;
  } finally {
    if (own === revision) busy.value = false;
  }
}
watch(
  [context, allowed],
  () => {
    reset();
    void run(false);
  },
  { immediate: true },
);
onScopeDispose(reset);
</script>

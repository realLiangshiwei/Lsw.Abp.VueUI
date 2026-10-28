<script setup lang="ts">
import { inject as injectAbp, useLocalization } from '@lsw-abpvue/core';
import { TimeZoneSettingsService } from '@lsw-abpvue/setting-management/proxy';
import {
  AbpButton,
  AbpFormField,
  AbpSelect,
  AbpSpinner,
  useToaster,
  type AbpOption,
} from '@lsw-abpvue/theme-shared';
import { onMounted, onScopeDispose, ref, shallowRef } from 'vue';
import { useSettingDraft, useSettingTabRefresh } from '../utils/setting-drafts.js';

const timeZones = injectAbp(TimeZoneSettingsService);
const localization = useLocalization();
const toaster = useToaster();

const loading = ref(true);
const failed = ref(false);
const busy = ref(false);
const selected = ref('');
const saved = ref('');
useSettingDraft(() => !loading.value && selected.value !== saved.value);
const options = shallowRef<AbpOption[]>([]);

let readController: AbortController | undefined;
async function load(): Promise<void> {
  if (busy.value) return;
  readController?.abort();
  const controller = new AbortController();
  readController = controller;
  const dirty = selected.value !== saved.value;
  loading.value = true;
  failed.value = false;
  try {
    const requestOptions = { signal: controller.signal };
    const [current, all] = await Promise.all([
      timeZones.get(requestOptions),
      timeZones.getTimezones(requestOptions),
    ]);
    if (controller.signal.aborted) return;
    // The list is localized by the server -- the first entry is its "default time zone".
    options.value = all.map(zone => ({ value: zone.value ?? '', label: zone.name ?? '' }));
    if (!dirty) selected.value = current;
    saved.value = current;
  } catch {
    if (!controller.signal.aborted) failed.value = true;
  } finally {
    if (!controller.signal.aborted) loading.value = false;
  }
}
onMounted(() => void load());
useSettingTabRefresh(load);
onScopeDispose(() => readController?.abort());

async function submit(): Promise<void> {
  busy.value = true;

  try {
    await timeZones.update(selected.value);
    saved.value = selected.value;
    toaster.success('AbpSettingManagement::SavedSuccessfully');
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <AbpSpinner v-if="loading" />
  <p v-else-if="failed" role="alert">
    {{ $t('AbpUi::ErrorLoadingDatatable') }}
    <AbpButton variant="secondary" @click="load">{{ $t('AbpUi::Refresh') }}</AbpButton>
  </p>
  <template v-else>
    <h2 class="h5 mb-3">{{ $t('AbpSettingManagement::Menu:TimeZone') }}</h2>

    <form class="abp-settings__form" novalidate @submit.prevent="submit">
      <AbpFormField
        :label="localization.t('AbpSettingManagement::DisplayName:Timezone')"
        :hint="localization.t('AbpSettingManagement::TimezoneHelpText')"
      >
        <template #default="{ id, describedBy }">
          <AbpSelect
            :id="id"
            v-model="selected"
            :options="options"
            :aria-describedby="describedBy"
          />
        </template>
      </AbpFormField>

      <div class="abp-settings__actions">
        <AbpButton type="submit" variant="primary" :loading="busy">
          {{ $t('AbpUi::Save') }}
        </AbpButton>
      </div>
    </form>
  </template>
</template>

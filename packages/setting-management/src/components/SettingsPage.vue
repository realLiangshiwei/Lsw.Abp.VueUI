<script setup lang="ts">
import { AbpPage, AbpTabList } from '@lsw-abpvue/components';
import { ConfigStateService, inject as injectAbp, WindowService } from '@lsw-abpvue/core';
import { SETTING_DRAFTS, useSettingTabs } from '@lsw-abpvue/setting-management/config';
import { ConfirmationStatus, useConfirmation } from '@lsw-abpvue/theme-shared';
import { computed, inject, onBeforeUnmount, provide, ref, watch } from 'vue';
import { matchedRouteKey, onBeforeRouteLeave } from 'vue-router';

const tabs = useSettingTabs();
const confirmation = useConfirmation();
const browser = injectAbp(WindowService);
const config = injectAbp(ConfigStateService);
const drafts = new Set<() => boolean>();
provide(SETTING_DRAFTS, {
  register(isDirty) {
    drafts.add(isDirty);
    return () => {
      drafts.delete(isDirty);
    };
  },
});
const hasDrafts = () => [...drafts].some(isDirty => isDirty());
if (inject(matchedRouteKey, undefined)) {
  onBeforeRouteLeave(
    async () =>
      !hasDrafts() ||
      (await confirmation.warn(
        'AbpUi::AreYouSureYouWantToCancelEditingWarningMessage',
        'AbpUi::AreYouSure',
      )) === ConfirmationStatus.confirm,
  );
}
function beforeUnload(event: BeforeUnloadEvent): void {
  if (!hasDrafts()) return;
  event.preventDefault();
  event.returnValue = '';
}
browser.nativeWindow?.addEventListener('beforeunload', beforeUnload);
onBeforeUnmount(() => browser.nativeWindow?.removeEventListener('beforeunload', beforeUnload));

const selected = ref('');

const context = computed(() =>
  JSON.stringify([
    config.snapshot().currentUser.id,
    config.snapshot().currentUser.isAuthenticated,
    config.snapshot().currentTenant.id,
    config.snapshot().multiTenancy.userSharingStrategy,
  ]),
);
const visible = computed(() =>
  config.snapshot().currentUser.isAuthenticated ? tabs.visible.value : [],
);
const active = computed(() => visible.value.find(tab => tab.name === selected.value));
const cacheKey = computed(() => `${context.value}:${visible.value.map(tab => tab.name).join(',')}`);

// Which tabs there are depends on the permissions and features that arrive with the
// configuration, so the first one is picked once there is one -- and again if the tab in
// front of you stops being visible.
watch(
  visible,
  next => {
    if (!next.some(tab => tab.name === selected.value)) selected.value = next[0]?.name ?? '';
  },
  { immediate: true },
);
</script>

<template>
  <AbpPage title="AbpSettingManagement::Settings">
    <p v-if="!visible.length" class="abp-settings__panel text-body-secondary">
      {{ $t('AbpSettingManagement::NoSettingsAvailable') }}
    </p>

    <div v-else class="abp-settings">
      <AbpTabList
        v-model="selected"
        :items="visible"
        :aria-label="$t('AbpSettingManagement::Settings')"
      />

      <div class="abp-settings__panel" role="tabpanel">
        <KeepAlive :key="cacheKey">
          <component :is="active.component" v-if="active" :key="active.name" />
        </KeepAlive>
      </div>
    </div>
  </AbpPage>
</template>

<template>
  <AbpPage title="AbpIdentity::Users">
    <AbpFormField v-slot="{ id, describedBy }" label="Assigned user" hint="Search by username">
      <AbpTypeahead
        :id="id"
        :key="context"
        v-model="userId"
        v-model:display-value="userName"
        :search="search"
        :disabled="!allowed || loadingRecord"
        :aria-describedby="describedBy"
        :min-length="2"
        clearable
      >
        <template #item="{ item }"
          ><strong>{{ item.label }}</strong></template
        >
        <template #empty>{{
          searchFailed ? 'Search failed. Edit the query to retry.' : 'No matching user'
        }}</template>
      </AbpTypeahead>
    </AbpFormField>
    <p v-if="recordFailed" role="alert">
      The selected user could not be loaded.
      <AbpButton variant="secondary" size="sm" @click="loadSelectedUser">Retry</AbpButton>
    </p>
    <output>Assigned user id: {{ userId ?? 'none' }}</output>
  </AbpPage>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { ConfigStateService, inject, usePermission } from '@lsw-abpvue/core';
import { AbpPage } from '@lsw-abpvue/components';
import { IdentityUserService } from '@lsw-abpvue/identity/proxy';
import {
  AbpButton,
  AbpFormField,
  AbpTypeahead,
  type AbpTypeaheadItem,
} from '@lsw-abpvue/theme-shared';

const users = inject(IdentityUserService);
const config = inject(ConfigStateService);
const permission = usePermission();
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
const userId = ref<string | null>(null);
const userName = ref('');
const loadingRecord = ref(false);
const recordFailed = ref(false);
const searchFailed = ref(false);
let contextRequest = new AbortController();
let revision = 0;
watch(
  context,
  () => {
    revision += 1;
    contextRequest.abort();
    contextRequest = new AbortController();
    userId.value = null;
    userName.value = '';
    loadingRecord.value = false;
    recordFailed.value = false;
    searchFailed.value = false;
    if (allowed.value) void loadSelectedUser();
  },
  { immediate: true, flush: 'sync' },
);
onBeforeUnmount(() => {
  revision += 1;
  contextRequest.abort();
});

async function loadSelectedUser(): Promise<void> {
  const initialUserId = config.snapshot().currentUser.id;
  if (!allowed.value || !initialUserId || loadingRecord.value) return;
  const own = revision;
  const signal = contextRequest.signal;
  loadingRecord.value = true;
  recordFailed.value = false;
  try {
    const user = await users.get(initialUserId, { signal });
    if (own !== revision || signal.aborted) return;
    userId.value = user.id ?? null;
    userName.value = user.userName ?? '';
  } catch {
    if (own === revision && !signal.aborted) recordFailed.value = true;
  } finally {
    if (own === revision) loadingRecord.value = false;
  }
}

async function search(
  term: string,
  controlSignal: AbortSignal,
): Promise<readonly AbpTypeaheadItem[]> {
  if (!allowed.value) return [];
  const own = revision;
  const signal = AbortSignal.any([controlSignal, contextRequest.signal]);
  searchFailed.value = false;
  try {
    const result = await users.getList(
      { filter: term, sorting: 'userName', skipCount: 0, maxResultCount: 10 },
      { signal },
    );
    if (own !== revision || signal.aborted) return [];
    return result.items.flatMap(user =>
      user.id ? [{ value: user.id, label: user.userName ?? user.id }] : [],
    );
  } catch {
    // The control expects a resolved list; RestService has already reported a real failure.
    if (own === revision && !signal.aborted) searchFailed.value = true;
    return [];
  }
}
</script>

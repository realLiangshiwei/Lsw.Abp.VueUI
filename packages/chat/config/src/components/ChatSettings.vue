<template>
  <section v-if="allowed" class="abp-chat-settings">
    <AbpSpinner v-if="loading" />
    <p v-else-if="loadFailed" role="alert">
      {{ localization.t('AbpUi::ErrorLoadingDatatable') }}
      <AbpButton variant="secondary" @click="load">{{
        localization.t('AbpUi::Refresh')
      }}</AbpButton>
    </p>
    <form v-else-if="ready" @submit.prevent="save">
      <AbpFormField
        v-slot="field"
        :label="localization.t('Chat::DisplayName:Abp.Chat.DeletingMessages')"
      >
        <AbpSelect :id="field.id" v-model="draft.deletingMessages" :options="messageOptions" />
      </AbpFormField>
      <AbpFormField
        v-if="draft.deletingMessages === ChatDeletingMessages.EnabledWithDeletionPeriod"
        v-slot="field"
        :label="localization.t('Chat::DisplayName:Abp.Chat.MessageDeletionPeriod')"
        :errors="
          invalidPeriod
            ? [
                localization.t(
                  draft.messageDeletionPeriod === null
                    ? 'AbpValidation::ThisFieldIsRequired.'
                    : 'AbpValidation::ThisFieldIsInvalid.',
                ),
              ]
            : []
        "
      >
        <AbpInput
          :id="field.id"
          v-model="draft.messageDeletionPeriod"
          type="number"
          :min="0"
          :max="2147483647"
          :step="1"
          :invalid="field.invalid"
          :aria-describedby="field.describedBy"
        />
      </AbpFormField>
      <AbpFormField
        v-if="draft.deletingMessages === ChatDeletingMessages.Enabled"
        v-slot="field"
        :label="localization.t('Chat::DisplayName:Abp.Chat.DeletingConversations')"
      >
        <AbpSelect
          :id="field.id"
          v-model="draft.deletingConversations"
          :options="conversationOptions"
        />
      </AbpFormField>
      <AbpButton type="submit" variant="primary" :loading="saving">{{
        localization.t('AbpUi::Save')
      }}</AbpButton>
    </form>
  </section>
</template>
<script setup lang="ts">
import {
  ChatDeletingConversations,
  ChatDeletingMessages,
  SettingsService,
} from '@lsw-abpvue/chat/proxy';
import { ConfigStateService, inject, useLocalization, usePermission } from '@lsw-abpvue/core';
import { useSettingDraft } from '@lsw-abpvue/setting-management/config';
import {
  AbpButton,
  AbpFormField,
  AbpInput,
  AbpSelect,
  AbpSpinner,
  useToaster,
} from '@lsw-abpvue/theme-shared';
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { ChatPolicyNames } from '../enums/chat.js';

const settings = inject(SettingsService);
const config = inject(ConfigStateService);
const permission = usePermission();
const localization = useLocalization();
const toaster = useToaster();
const allowed = computed(
  () =>
    config.snapshot().currentUser.isAuthenticated &&
    permission.isGranted<string>(ChatPolicyNames.SettingManagement) &&
    config.snapshot().features.values['Chat.Enable']?.toLowerCase() !== 'false',
);
const context = computed(() =>
  JSON.stringify([
    config.snapshot().currentUser.id,
    config.snapshot().currentTenant.id,
    allowed.value,
  ]),
);
const messageOptions = computed(() => [
  { value: ChatDeletingMessages.Enabled, label: localization.t('Chat::Enabled') },
  { value: ChatDeletingMessages.Disabled, label: localization.t('Chat::Disabled') },
  {
    value: ChatDeletingMessages.EnabledWithDeletionPeriod,
    label: localization.t('Chat::EnabledWithDeletionPeriod'),
  },
]);
const conversationOptions = computed(() => [
  { value: ChatDeletingConversations.Enabled, label: localization.t('Chat::Enabled') },
  { value: ChatDeletingConversations.Disabled, label: localization.t('Chat::Disabled') },
]);
const draft = reactive<{
  deletingMessages: number;
  deletingConversations: number;
  messageDeletionPeriod: number | null;
}>({
  deletingMessages: ChatDeletingMessages.Enabled,
  deletingConversations: ChatDeletingConversations.Enabled,
  messageDeletionPeriod: 0,
});
const baseline = ref('');
const ready = ref(false);
const loading = ref(false);
const saving = ref(false);
const loadFailed = ref(false);
const submitted = ref(false);
const invalidPeriod = computed(
  () =>
    submitted.value &&
    draft.deletingMessages === ChatDeletingMessages.EnabledWithDeletionPeriod &&
    (draft.messageDeletionPeriod === null ||
      !Number.isSafeInteger(draft.messageDeletionPeriod) ||
      draft.messageDeletionPeriod < 0 ||
      draft.messageDeletionPeriod > 2147483647),
);
useSettingDraft(() => ready.value && JSON.stringify(draft) !== baseline.value);
let request: AbortController | undefined;
let revision = 0;

async function load(): Promise<void> {
  request?.abort();
  if (!allowed.value) return;
  const own = ++revision;
  request = new AbortController();
  loading.value = true;
  loadFailed.value = false;
  try {
    const value = await settings.get({ signal: request.signal });
    if (own !== revision) return;
    Object.assign(draft, {
      deletingMessages: value.deletingMessages ?? ChatDeletingMessages.Enabled,
      deletingConversations: value.deletingConversations ?? ChatDeletingConversations.Enabled,
      messageDeletionPeriod: value.messageDeletionPeriod ?? 0,
    });
    baseline.value = JSON.stringify(draft);
    ready.value = true;
  } catch {
    if (own === revision) loadFailed.value = true;
  } finally {
    if (own === revision) loading.value = false;
  }
}

async function save(): Promise<void> {
  submitted.value = true;
  if (saving.value || invalidPeriod.value || !allowed.value) return;
  const own = revision;
  const input = { ...draft, messageDeletionPeriod: draft.messageDeletionPeriod ?? 0 };
  saving.value = true;
  try {
    await settings.update(input);
    if (own !== revision) return;
    baseline.value = JSON.stringify(input);
    toaster.success('AbpUi::SavedSuccessfully');
    await config.refreshAppState();
  } catch {
    // The shared HTTP error handler reports failures and leaves the draft available.
  } finally {
    if (own === revision) saving.value = false;
  }
}

watch(
  context,
  () => {
    revision++;
    request?.abort();
    ready.value = false;
    loading.value = false;
    saving.value = false;
    if (allowed.value) void load();
  },
  { immediate: true, flush: 'sync' },
);
onBeforeUnmount(() => {
  revision++;
  request?.abort();
});
</script>

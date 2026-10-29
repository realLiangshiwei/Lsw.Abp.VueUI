<template>
  <AbpModal
    v-model:visible="visible"
    :busy="state.writing.value"
    :dirty="dirty"
    :size="size"
    :suppress-unsaved-changes-warning="readonly || dirty === false"
  >
    <template #header>{{ $t(title) }}</template>
    <p v-if="state.busy.value && !ready" role="status">{{ $t('AbpUi::LoadingWithThreeDot') }}</p>
    <p v-else-if="state.readError.value || state.unknown.value" role="alert">
      {{ $t('AbpUi::ErrorLoadingDatatable') }}
      <AbpButton variant="secondary" :disabled="state.busy.value" @click="$emit('refresh')">{{
        $t('AbpUi::Refresh')
      }}</AbpButton>
    </p>
    <fieldset
      v-if="ready"
      class="abp-cms-dialog-body"
      :disabled="state.busy.value || state.unknown.value || state.readError.value"
      :inert="state.busy.value || state.unknown.value || state.readError.value"
    >
      <slot />
    </fieldset>
    <template #footer="{ close }">
      <AbpButton
        class="abp-cms-secondary-action"
        variant="secondary"
        :disabled="state.writing.value"
        @click="close"
        >{{ $t(readonly ? 'AbpUi::Close' : 'AbpUi::Cancel') }}</AbpButton
      >
      <AbpButton
        v-if="!readonly"
        :disabled="!ready || state.readError.value || state.unknown.value || disabled"
        :loading="state.busy.value"
        @click="$emit('save')"
        >{{ $t(saveText ?? 'AbpUi::Save') }}</AbpButton
      >
    </template>
  </AbpModal>
</template>
<script setup lang="ts">
import { AbpButton, AbpModal } from '@lsw-abpvue/theme-shared';
import type { CmsKitProState } from '../utils/use-cms-kit-pro.js';
withDefaults(
  defineProps<{
    state: CmsKitProState;
    title: string;
    ready: boolean;
    dirty?: boolean | undefined;
    readonly?: boolean | undefined;
    disabled?: boolean | undefined;
    saveText?: string | undefined;
    size?: 'sm' | 'md' | 'lg' | 'xl' | undefined;
  }>(),
  { size: 'lg', dirty: undefined, readonly: false, disabled: false, saveText: undefined },
);
const visible = defineModel<boolean>('visible', { default: true });
defineEmits<{ save: []; refresh: [] }>();
</script>
<style scoped>
.abp-cms-dialog-body {
  border: 0;
  padding: 0;
  margin: 0;
  min-width: 0;
}
</style>

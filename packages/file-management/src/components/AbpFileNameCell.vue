<template>
  <span class="abp-file-name">
    <AbpFileGlyph :record="record" />
    <button
      v-if="workspace.can('view', record)"
      type="button"
      class="abp-file-link"
      :title="record.name"
      @click="workspace.open(record)"
    >
      {{ record.name }}
    </button>
    <span v-else class="abp-file-label">{{ record.name }}</span>
    <i
      v-if="record.shared && workspace.permission.isGranted(Policy.FileDescriptorShare)"
      class="bi bi-link-45deg"
      :title="$t('FileManagement::ShareWarningTooltip')"
      aria-hidden="true"
    />
  </span>
</template>

<script setup lang="ts">
import { inject } from '@lsw-abpvue/core';
import { FileManagementPolicyNames as Policy } from '@lsw-abpvue/file-management/config';
import type { DirectoryContentDto } from '@lsw-abpvue/file-management/proxy';
import { FILE_MANAGEMENT_WORKSPACE } from '../tokens/workspace.token.js';
import AbpFileGlyph from './AbpFileGlyph.vue';

defineProps<{ record: DirectoryContentDto }>();
const workspace = inject(FILE_MANAGEMENT_WORKSPACE);
</script>

<style scoped>
.abp-file-name {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}
.abp-file-link {
  border: 0;
  background: transparent;
  padding: 0.3rem 0;
  color: inherit;
  text-align: start;
  font-weight: 500;
}
.abp-file-link,
.abp-file-label {
  min-width: 0;
  white-space: normal;
  overflow-wrap: anywhere;
}
.abp-file-link:hover {
  color: var(--bs-primary, #315efb);
  text-decoration: underline;
}
.abp-file-link:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}
@media (max-width: 640px) {
  .abp-file-name {
    min-width: 0;
    gap: 0.4rem;
  }
}
</style>

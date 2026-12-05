<template>
  <AbpModal
    v-model:visible="visible"
    size="md"
    centered
    :busy="checking"
    :dirty="entries.some(item => item.status !== 'complete')"
    :suppress-unsaved-changes-warning="!active && complete === entries.length"
  >
    <template #header>{{ $t('FileManagement::UploadFiles') }}</template>
    <div class="abp-file-upload">
      <p class="abp-file-upload-destination">
        <i class="bi bi-folder2-open" aria-hidden="true" />
        {{ $t('FileManagement::UploadFileModalTitle', directoryName) }}
      </p>
      <div
        class="abp-file-upload-drop"
        :class="{ 'abp-file-upload-drop-filled': entries.length }"
        @dragover.prevent
        @drop.prevent="drop"
      >
        <span class="abp-file-upload-cloud"
          ><i class="bi bi-cloud-arrow-up" aria-hidden="true"
        /></span>
        <strong>{{ $t('FileManagement::DropHint') }}</strong>
        <label class="abp-file-browse">
          {{ $t(entries.length ? 'FileManagement::AddMoreFiles' : 'FileManagement::Browse') }}
          <input
            type="file"
            multiple
            :accept="options.allowedFileTypes?.join(',')"
            :disabled="active"
            @change="choose"
          />
        </label>
      </div>
      <p v-if="notice" class="abp-file-upload-error" role="alert">{{ notice }}</p>
      <template v-if="entries.length">
        <div class="abp-file-upload-summary">
          <strong
            >{{ $t('::FileManagementUi:Files') }} <span>{{ entries.length }}</span></strong
          >
          <small>{{ $t('FileManagement::TotalFileSize', formatFileSize(totalSize)) }}</small>
        </div>
        <ul class="abp-file-upload-list">
          <li v-for="entry in entries" :key="entry.id" :data-status="entry.status">
            <AbpFileGlyph :record="{ name: entry.name, isDirectory: false }" />
            <div>
              <input
                v-model="entry.name"
                type="text"
                class="abp-file-upload-name"
                :title="entry.name"
                :aria-label="$t('FileManagement::FileName')"
                :disabled="active || entry.status === 'complete' || entry.status === 'unknown'"
              />
              <div class="abp-file-upload-meta">
                <small>{{ formatFileSize(entry.file.size) }}</small>
                <span v-if="entry.status !== 'pending'" class="abp-file-upload-status">
                  <i
                    v-if="entry.status === 'complete'"
                    class="bi bi-check-circle-fill"
                    aria-hidden="true"
                  />
                  {{ $t(statusText[entry.status]) }}
                </span>
              </div>
              <p v-if="entry.error" class="abp-file-upload-error" role="alert">{{ entry.error }}</p>
            </div>
            <AbpButton
              variant="link"
              class="abp-file-upload-remove"
              :disabled="active || entry.status === 'unknown'"
              :aria-label="`${$t('FileManagement::RemoveFile')}: ${entry.name}`"
              @click="remove(entry.id)"
              ><i class="bi bi-x-lg" aria-hidden="true" />
            </AbpButton>
          </li>
        </ul>
      </template>
      <div
        v-if="active || complete"
        class="abp-file-upload-progress"
        role="status"
        aria-live="polite"
      >
        <span>{{ complete }} / {{ entries.length }}</span>
        <span>{{ Math.round((complete / entries.length) * 100) }}%</span>
        <progress
          :value="complete"
          :max="entries.length"
          :aria-label="$t('FileManagement::Uploading')"
        />
      </div>
      <p v-if="hasUnknown" class="abp-file-upload-error" role="alert">
        {{ $t('FileManagement::UploadFailed') }}
        <AbpButton variant="secondary" :disabled="active || checking" @click="review">{{
          $t('AbpUi::Refresh')
        }}</AbpButton>
      </p>
    </div>
    <template #footer="{ close }">
      <AbpButton
        :variant="finished ? 'primary' : 'secondary'"
        :outline="!finished"
        @click="close"
        >{{ $t(finished ? 'FileManagement::Done' : 'AbpUi::Close') }}</AbpButton
      >
      <template v-if="active"
        ><AbpButton variant="secondary" :disabled="paused || checking" @click="pause">{{
          $t('FileManagement::PauseUpload')
        }}</AbpButton
        ><AbpButton variant="danger" outline :disabled="checking" @click="cancel">{{
          $t('FileManagement::CancelUpload')
        }}</AbpButton></template
      >
      <AbpButton
        v-else-if="!finished"
        :icon-class="paused ? 'bi bi-play' : 'bi bi-cloud-arrow-up'"
        :disabled="checking || hasUnknown || !entries.length || complete === entries.length"
        @click="start"
        >{{
          $t(
            paused
              ? 'FileManagement::ResumeUpload'
              : entries.some(item => item.status === 'error')
                ? 'FileManagement::RetryUpload'
                : 'FileManagement::UploadFiles',
          )
        }}</AbpButton
      >
    </template>
  </AbpModal>
</template>

<script setup lang="ts">
import { inject } from '@lsw-abpvue/core';
import { AbpButton, AbpModal } from '@lsw-abpvue/theme-shared';
import { computed } from 'vue';
import { FILE_MANAGEMENT_WORKSPACE } from '../tokens/workspace.token.js';
import { formatFileSize } from '../utils/files.js';
import { useUploadQueue } from '../utils/use-upload-queue.js';
import AbpFileGlyph from './AbpFileGlyph.vue';

const workspace = inject(FILE_MANAGEMENT_WORKSPACE);
const visible = computed({
  get: () => workspace.uploadVisible.value,
  set: value => {
    workspace.uploadVisible.value = value;
  },
});
const {
  options,
  entries,
  active,
  checking,
  paused,
  notice,
  complete,
  totalSize,
  hasUnknown,
  directoryName,
  add,
  start,
  pause,
  cancel,
  remove,
  review,
} = useUploadQueue();
const finished = computed(
  () => !active.value && entries.value.length > 0 && complete.value === entries.value.length,
);
const statusText = {
  uploading: 'FileManagement::Uploading',
  complete: 'FileManagement::UploadComplete',
  error: 'FileManagement::UploadFailed',
  unknown: 'FileManagement::UploadFailed',
};
function choose(event: Event): void {
  if (!(event.target instanceof HTMLInputElement)) return;
  add(Array.from(event.target.files ?? []));
  event.target.value = '';
}
function drop(event: DragEvent): void {
  if (event.dataTransfer?.files.length) add(Array.from(event.dataTransfer.files));
}
add(workspace.droppedFiles.value);
</script>

<style scoped>
.abp-file-upload {
  display: grid;
  gap: 1rem;
}
.abp-file-upload-destination {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin: 0;
  color: var(--bs-secondary-color, #68758b);
  font-size: 0.8125rem;
  overflow-wrap: anywhere;
}
.abp-file-upload-drop {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.75rem;
  min-height: 7.5rem;
  border: 1px dashed var(--bs-border-color, #c9d3e4);
  border-radius: 0.75rem;
  padding: 1rem;
  background: var(--bs-tertiary-bg, #f7f9fc);
  font-size: 0.875rem;
}
.abp-file-upload-drop-filled {
  min-height: 5.5rem;
}
.abp-file-upload-cloud {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.625rem;
  background: var(--abp-accent-soft, var(--bs-primary-bg-subtle));
  font-size: 1.5rem;
  color: var(--bs-primary, #315efb);
}
.abp-file-browse {
  position: relative;
  overflow: hidden;
  padding: 0.4rem 0.625rem;
  border: 1px solid var(--bs-border-color, #c9d3e4);
  border-radius: 0.375rem;
  background: var(--abp-surface, var(--bs-body-bg));
  color: var(--bs-primary, #315efb);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
}
.abp-file-browse input {
  position: absolute;
  inset: 0;
  opacity: 0;
  width: 100%;
  cursor: pointer;
}
.abp-file-browse:focus-within {
  outline: 2px solid var(--bs-primary, #315efb);
  outline-offset: 3px;
}
.abp-file-upload-summary,
.abp-file-upload-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
}
.abp-file-upload-summary {
  justify-content: space-between;
  margin-bottom: -0.5rem;
}
.abp-file-upload-summary strong {
  font-size: 0.8125rem;
}
.abp-file-upload-summary strong > span {
  margin-inline-start: 0.375rem;
  color: var(--bs-secondary-color, #68758b);
  font-weight: 400;
}
.abp-file-upload-summary small,
.abp-file-upload-meta small {
  color: var(--bs-secondary-color, #68758b);
  font-size: inherit;
}
.abp-file-upload-list {
  display: grid;
  gap: 0.5rem;
  list-style: none;
  margin: 0;
  padding: 0.125rem;
  max-height: min(18rem, 40dvh);
  overflow: auto;
}
.abp-file-upload-list li {
  display: grid;
  grid-template-columns: 2rem minmax(0, 1fr) 2rem;
  align-items: center;
  gap: 0.625rem;
  padding: 0.625rem;
  border: 1px solid var(--bs-border-color, #dfe4ed);
  border-radius: 0.625rem;
}
.abp-file-upload-list li > div {
  min-width: 0;
}
.abp-file-upload-name {
  width: 100%;
  padding: 0.25rem;
  border: 1px solid transparent;
  border-radius: 0.375rem;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
}
.abp-file-upload-name:not(:disabled):hover,
.abp-file-upload-name:focus {
  border-color: var(--bs-primary, #315efb);
  outline: 0;
}
.abp-file-upload-meta {
  padding-inline: 0.3rem;
}
.abp-file-upload-error {
  margin: 0;
  color: var(--bs-danger, #c03a45);
  font-size: 0.8125rem;
}
.abp-file-upload-status {
  color: var(--bs-primary, #315efb);
}
[data-status='complete'] .abp-file-upload-status {
  color: var(--bs-success, #198754);
}
[data-status='error'] .abp-file-upload-status,
[data-status='unknown'] .abp-file-upload-status {
  color: var(--bs-danger, #c03a45);
}
.abp-file-upload-remove {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: 0;
  color: var(--bs-secondary-color, #68758b);
}
.abp-file-upload-progress {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem;
  color: var(--bs-secondary-color, #68758b);
  font-size: 0.75rem;
}
.abp-file-upload-progress progress {
  flex-basis: 100%;
  width: 100%;
  height: 5px;
  appearance: none;
  border: 0;
  border-radius: 1rem;
  overflow: hidden;
  accent-color: var(--bs-primary, #315efb);
}
.abp-file-upload-progress progress::-webkit-progress-bar {
  background: var(--bs-tertiary-bg, #f7f9fc);
}
.abp-file-upload-progress progress::-webkit-progress-value {
  background: var(--bs-primary, #315efb);
}
.abp-file-upload-progress progress::-moz-progress-bar {
  background: var(--bs-primary, #315efb);
}
@media (max-width: 575px) {
  .abp-file-upload-drop {
    grid-template-columns: auto minmax(0, 1fr);
  }
  .abp-file-upload-cloud {
    grid-row: span 2;
  }
  .abp-file-browse {
    grid-column: 2;
    justify-self: start;
  }
}
</style>

<template>
  <AbpModal
    v-model:visible="visible"
    size="lg"
    :busy="checking"
    :dirty="entries.some(item => item.status !== 'complete')"
    :suppress-unsaved-changes-warning="!active && complete === entries.length"
  >
    <template #header>{{ $t('FileManagement::UploadFileModalTitle', directoryName) }}</template>
    <div class="abp-file-upload-drop" @dragover.prevent @drop.prevent="drop">
      <i class="bi bi-cloud-arrow-up" aria-hidden="true" /><strong>{{
        $t('FileManagement::DropHint')
      }}</strong>
      <label class="abp-file-browse"
        ><span>{{
          $t(entries.length ? 'FileManagement::AddMoreFiles' : 'FileManagement::Browse')
        }}</span
        ><input
          type="file"
          multiple
          :accept="options.allowedFileTypes?.join(',')"
          :disabled="active"
          @change="choose"
      /></label>
    </div>
    <p v-if="notice" role="alert">{{ notice }}</p>
    <ul class="abp-file-upload-list">
      <li v-for="entry in entries" :key="entry.id">
        <i
          :class="
            entry.status === 'complete'
              ? 'bi bi-check-circle-fill abp-file-upload-done'
              : 'bi bi-file-earmark'
          "
          aria-hidden="true"
        />
        <div>
          <AbpInput
            v-model="entry.name"
            :aria-label="$t('FileManagement::FileName')"
            :disabled="active || entry.status === 'complete' || entry.status === 'unknown'"
          /><small
            >{{ formatFileSize(entry.file.size) }} · {{ $t(statusText[entry.status]) }}</small
          >
          <p v-if="entry.error" role="alert">{{ entry.error }}</p>
        </div>
        <AbpButton
          variant="light"
          :disabled="active || entry.status === 'unknown'"
          :aria-label="`${$t('FileManagement::RemoveFile')}: ${entry.name}`"
          @click="remove(entry.id)"
          ><i class="bi bi-x-lg" aria-hidden="true"
        /></AbpButton>
      </li>
    </ul>
    <div v-if="entries.length" class="abp-file-upload-progress" role="status" aria-live="polite">
      <span>{{ complete }} / {{ entries.length }}</span
      ><span>{{ $t('FileManagement::TotalFileSize', formatFileSize(totalSize)) }}</span
      ><progress
        :value="complete"
        :max="entries.length"
        :aria-label="$t('FileManagement::Uploading')"
      />
    </div>
    <p v-if="hasUnknown" role="alert">
      {{ $t('FileManagement::UploadFailed') }}
      <AbpButton variant="secondary" :disabled="active || checking" @click="review">{{
        $t('AbpUi::Refresh')
      }}</AbpButton>
    </p>
    <template #footer="{ close }">
      <AbpButton variant="secondary" @click="close">{{ $t('FileManagement::Done') }}</AbpButton>
      <template v-if="active"
        ><AbpButton variant="secondary" :disabled="paused || checking" @click="pause">{{
          $t('FileManagement::PauseUpload')
        }}</AbpButton
        ><AbpButton variant="danger" outline :disabled="checking" @click="cancel">{{
          $t('FileManagement::CancelUpload')
        }}</AbpButton></template
      >
      <AbpButton
        v-else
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
import { AbpButton, AbpInput, AbpModal } from '@lsw-abpvue/theme-shared';
import { computed } from 'vue';
import { FILE_MANAGEMENT_WORKSPACE } from '../tokens/workspace.token.js';
import { formatFileSize } from '../utils/files.js';
import { useUploadQueue } from '../utils/use-upload-queue.js';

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
const statusText = {
  pending: 'FileManagement::FileName',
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
.abp-file-upload-drop {
  display: grid;
  justify-items: center;
  gap: 0.5rem;
  border: 1px dashed var(--bs-border-color, #c9d3e4);
  border-radius: 10px;
  padding: 2rem 1rem;
  background: var(--bs-tertiary-bg, #f7f9fc);
}
.abp-file-upload-drop > i {
  font-size: 2rem;
  color: var(--bs-primary, #315efb);
}
.abp-file-browse {
  position: relative;
  overflow: hidden;
  color: var(--bs-primary, #315efb);
  text-decoration: underline;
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
.abp-file-upload-list {
  list-style: none;
  padding: 0;
  max-height: 19rem;
  overflow: auto;
}
.abp-file-upload-list li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.8rem 0;
  border-bottom: 1px solid var(--bs-border-color, #dfe4ed);
}
.abp-file-upload-list li > div {
  flex: 1;
  min-width: 0;
}
.abp-file-upload-list li > i {
  font-size: 1.4rem;
}
.abp-file-upload-list small {
  color: var(--bs-secondary-color, #68758b);
}
.abp-file-upload-list p {
  margin: 0.3rem 0 0;
  color: var(--bs-danger, #c03a45);
  font-size: 0.85rem;
}
.abp-file-upload-done {
  color: var(--bs-success, #198754);
}
.abp-file-upload-progress {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.8rem;
}
.abp-file-upload-progress progress {
  flex-basis: 100%;
  width: 100%;
  height: 6px;
  accent-color: var(--bs-primary, #315efb);
}
</style>

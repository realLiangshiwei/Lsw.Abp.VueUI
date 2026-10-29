<template>
  <span class="abp-file-glyph" :data-kind="fileIcon(record)" aria-hidden="true">
    <svg v-if="record.isDirectory" viewBox="0 0 64 52" fill="none">
      <path
        d="M3 10a6 6 0 0 1 6-6h15l7 7h24a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Z"
        fill="currentColor"
        opacity=".55"
      />
      <path
        d="M3 21a6 6 0 0 1 6-6h46a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Z"
        fill="currentColor"
      />
    </svg>
    <template v-else>
      <svg viewBox="0 0 48 60" fill="none">
        <path
          d="M8 1h21l13 13v41a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V5a4 4 0 0 1 4-4Z"
          fill="currentColor"
          opacity=".12"
        />
        <path d="M29 1v10a3 3 0 0 0 3 3h10" fill="currentColor" opacity=".25" />
      </svg>
      <i :class="fileIcon(record)" />
      <small>{{ record.name?.split('.').pop()?.slice(0, 5).toUpperCase() }}</small>
    </template>
  </span>
</template>

<script setup lang="ts">
import type { DirectoryContentDto } from '@lsw-abpvue/file-management/proxy';
import { fileIcon } from '../utils/files.js';

defineProps<{ record: Pick<DirectoryContentDto, 'name' | 'isDirectory'> }>();
</script>

<style scoped>
.abp-file-glyph {
  position: relative;
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  width: 2rem;
  height: 2.25rem;
  color: #5175c5;
}
.abp-file-glyph svg {
  width: 100%;
  height: 100%;
}
.abp-file-glyph > i {
  position: absolute;
  font-size: 1.15em;
}
.abp-file-glyph small {
  display: none;
}
.abp-file-glyph[data-kind*='folder'] {
  color: #5695d9;
}
.abp-file-glyph[data-kind*='pdf'] {
  color: #d85c57;
}
.abp-file-glyph[data-kind*='spreadsheet'] {
  color: #2b9672;
}
.abp-file-glyph[data-kind*='image'] {
  color: #8b6bbe;
}
.abp-file-glyph[data-kind*='zip'] {
  color: #bd8b38;
}
.abp-file-glyph[data-kind*='play'],
.abp-file-glyph[data-kind*='music'] {
  color: #bf648b;
}
</style>

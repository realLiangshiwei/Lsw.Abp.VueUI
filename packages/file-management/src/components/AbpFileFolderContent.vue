<template>
  <div
    class="abp-file-content"
    :aria-busy="list.requestStatus.value === 'loading'"
    :inert="busy || uncertain || undefined"
  >
    <div class="abp-file-controls">
      <label class="abp-file-search">
        <i class="bi bi-search" aria-hidden="true" />
        <input
          v-model="list.filter.value"
          type="search"
          :placeholder="$t('::FileManagementUi:SearchFiles')"
          :aria-label="$t('::FileManagementUi:SearchFiles')"
        />
      </label>
      <div class="abp-file-views" role="group" :aria-label="$t('FileManagement::AllFiles')">
        <button
          v-for="mode in views"
          :key="mode.id"
          type="button"
          :aria-label="$t(mode.label)"
          :title="$t(mode.label)"
          :aria-pressed="view === mode.id"
          @click="view = mode.id"
        >
          <i :class="mode.icon" aria-hidden="true" />
        </button>
      </div>
    </div>
    <AbpPageToolbar :data="items" />
    <p v-if="error" role="alert" class="abp-file-error">
      {{ $t('AbpUi::ErrorLoadingDatatable') }}
      <AbpButton variant="secondary" @click="list.getWithoutPageReset()">{{
        $t('AbpUi::Refresh')
      }}</AbpButton>
    </p>
    <AbpExtensibleTable
      v-else
      :data="items"
      :list="list"
      record-key="id"
      caption="FileManagement::Menu:FileManagement"
      actions-position="end"
      :actions-column-width="64"
    >
      <template v-if="view === 'grid' && items.length" #content="{ rows, props }">
        <div class="abp-file-sort">
          <label>
            {{ $t('::FileManagementUi:SortBy') }}
            <select v-model="list.sortKey.value">
              <option
                v-for="prop in props.filter(prop => prop.sortable)"
                :key="prop.name"
                :value="prop.name"
              >
                {{ $t(prop.displayName) }}
              </option>
            </select>
          </label>
          <button
            type="button"
            :aria-label="
              $t(
                list.sortOrder.value === 'asc'
                  ? '::FileManagementUi:Descending'
                  : '::FileManagementUi:Ascending',
              )
            "
            @click="list.sortOrder.value = list.sortOrder.value === 'asc' ? 'desc' : 'asc'"
          >
            <i
              :class="list.sortOrder.value === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"
              aria-hidden="true"
            />
          </button>
        </div>
        <section v-for="group in groups" :key="group.label" class="abp-file-group">
          <template v-if="rows.some(row => row.record.isDirectory === group.directory)">
            <h2>{{ $t(group.label) }}</h2>
            <ul class="abp-file-cards" :class="{ 'abp-file-folders': group.directory }">
              <template v-for="row in rows" :key="row.record.id ?? row.index">
                <li v-if="row.record.isDirectory === group.directory" class="abp-file-card">
                  <div v-if="!group.directory" class="abp-file-preview" aria-hidden="true">
                    <AbpFileGlyph :record="row.record" />
                  </div>
                  <div class="abp-file-card-info">
                    <div
                      v-for="cell in row.cells"
                      :key="cell.prop.name"
                      class="abp-file-card-cell"
                      :data-prop="cell.prop.name"
                      :class="cell.prop.className"
                    >
                      <AbpPropCell
                        v-if="cell.prop.component"
                        :prop="cell.prop"
                        :record="row.record"
                        :index="row.index"
                        :value="cell.value"
                      />
                      <button
                        v-else-if="cell.prop.action"
                        type="button"
                        class="abp-file-card-value"
                        @click="cell.activate"
                      >
                        {{ cell.value }}
                      </button>
                      <span v-else :title="$t(cell.prop.displayName)">{{ cell.value }}</span>
                    </div>
                  </div>
                  <div class="abp-file-card-actions">
                    <AbpGridActions
                      :record="row.record"
                      :index="row.index"
                      :aria-label="`${$t('AbpUi::Actions')}: ${row.record.name ?? ''}`"
                      ><template #trigger
                        ><i class="bi bi-three-dots-vertical" aria-hidden="true" /></template
                    ></AbpGridActions>
                  </div>
                </li>
              </template>
            </ul>
          </template>
        </section>
      </template>
      <template #actions="{ row, index }">
        <AbpGridActions
          :record="row"
          :index="index"
          :aria-label="`${$t('AbpUi::Actions')}: ${row.name ?? ''}`"
          ><template #trigger><i class="bi bi-three-dots" aria-hidden="true" /></template
        ></AbpGridActions>
      </template>
      <template #empty>
        <div class="abp-file-empty" role="status">
          <div class="abp-file-empty-art" aria-hidden="true">
            <i :class="list.filter.value ? 'bi bi-search' : 'bi bi-cloud-arrow-up'" />
          </div>
          <template v-if="list.requestStatus.value === 'loading'"
            ><h2>{{ $t('AbpUi::LoadingWithThreeDot') }}</h2></template
          >
          <template v-else>
            <h2>
              {{
                $t(
                  list.filter.value
                    ? '::FileManagementUi:NoResults'
                    : '::FileManagementUi:EmptyTitle',
                )
              }}
            </h2>
            <p>
              {{
                $t(
                  list.filter.value
                    ? '::FileManagementUi:NoResultsHint'
                    : '::FileManagementUi:EmptyHint',
                )
              }}
            </p>
            <AbpButton v-if="canCreate(true) && !list.filter.value" @click="openUpload()"
              ><i class="bi bi-upload" aria-hidden="true" />{{
                $t('FileManagement::UploadFiles')
              }}</AbpButton
            >
          </template>
        </div>
      </template>
    </AbpExtensibleTable>
  </div>
</template>

<script setup lang="ts">
import {
  AbpExtensibleTable,
  AbpGridActions,
  AbpPageToolbar,
  AbpPropCell,
} from '@lsw-abpvue/components';
import { inject } from '@lsw-abpvue/core';
import type { DirectoryContentDto } from '@lsw-abpvue/file-management/proxy';
import { AbpButton } from '@lsw-abpvue/theme-shared';
import { ref, watch } from 'vue';
import { FILE_MANAGEMENT_WORKSPACE } from '../tokens/workspace.token.js';
import AbpFileGlyph from './AbpFileGlyph.vue';

const { items, error, list, busy, uncertain, canCreate, openUpload } =
  inject(FILE_MANAGEMENT_WORKSPACE);
const view = ref('grid');
const views = [
  { id: 'grid', label: '::FileManagementUi:GridView', icon: 'bi bi-grid' },
  { id: 'list', label: '::FileManagementUi:ListView', icon: 'bi bi-list-ul' },
];
const groups = [
  { label: '::FileManagementUi:Folders', directory: true },
  { label: '::FileManagementUi:Files', directory: false },
];
const emit = defineEmits<{ contentUpdate: [items: readonly DirectoryContentDto[]] }>();
watch(items, value => emit('contentUpdate', value), { immediate: true });
</script>

<style scoped>
.abp-file-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.9rem;
}
.abp-file-search {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: min(100%, 20.4rem);
  padding: 0.45rem 0.6rem;
  border: 1px solid transparent;
  border-radius: 0.5rem;
  background: var(--bs-tertiary-bg, #f4f6f9);
  color: var(--bs-secondary-color, #697586);
}
.abp-file-search:focus-within {
  border-color: var(--bs-primary, #416bc5);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--bs-primary, #416bc5) 10%, transparent);
}
.abp-file-search input {
  border: 0;
  outline: 0;
  width: 100%;
  min-width: 0;
  background: transparent;
  color: var(--bs-body-color, #25314a);
  font: inherit;
  font-size: 0.875rem;
}
.abp-file-search input::placeholder {
  color: var(--bs-secondary-color, #697586);
  opacity: 1;
}
.abp-file-views {
  display: flex;
  flex-shrink: 0;
  padding: 3px;
  border: 1px solid var(--bs-border-color, #e2e7ef);
  border-radius: 0.65rem;
  gap: 2px;
}
.abp-file-views button {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 1.875rem;
  border: 0;
  border-radius: 0.4rem;
  background: transparent;
  color: var(--bs-secondary-color, #697586);
}
.abp-file-views button[aria-pressed='true'] {
  background: var(--bs-primary-bg-subtle, #eaf0fc);
  color: var(--bs-primary, #416bc5);
}
.abp-file-content :deep(.abp-page-toolbar:empty) {
  display: none;
}
.abp-file-content :deep(.abp-page-toolbar:not(:empty)) {
  margin-bottom: 1rem;
}
.abp-file-content :deep(.abp-extensible-table),
.abp-file-content :deep(.abp-table-wrapper) {
  border: 0;
  border-radius: 0;
  box-shadow: none;
  background: transparent;
}
.abp-file-content :deep(.abp-extensible-table) {
  overflow: visible;
}
.abp-file-content :deep(.abp-extensible-table-footer) {
  margin-top: 1.05rem;
  padding: 0.6rem 0 0;
  border-color: var(--bs-border-color, #e7ebf1);
}
.abp-file-content :deep(td) {
  padding-block: 0.45rem;
}
.abp-file-content :deep(th) {
  background: transparent;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--bs-secondary-color, #697586);
}
.abp-file-content :deep(.abp-table tbody tr:last-child td) {
  border-bottom: 0;
}
.abp-file-sort {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
  color: var(--bs-secondary-color, #697586);
  font-size: 0.8rem;
}
.abp-file-sort label {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}
.abp-file-sort select {
  width: auto;
  border: 0;
  background: transparent;
  color: var(--bs-body-color, #25314a);
  font: inherit;
}
.abp-file-sort button {
  border: 0;
  border-radius: 0.4rem;
  width: 2rem;
  height: 2rem;
  background: transparent;
  color: inherit;
}
.abp-file-group + .abp-file-group {
  margin-top: 1.2rem;
}
.abp-file-group h2 {
  margin: 0 0 0.75rem;
  font-size: 0.85rem;
  font-weight: 600;
}
.abp-file-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 0.75rem;
  padding: 0;
  margin: 0;
  list-style: none;
}
.abp-file-card {
  position: relative;
  min-width: 0;
  border: 1px solid var(--bs-border-color, #e2e7ef);
  border-radius: 0.5rem;
  background: var(--abp-file-surface);
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}
.abp-file-card:hover,
.abp-file-card:focus-within {
  border-color: color-mix(in srgb, var(--bs-primary, #416bc5) 45%, var(--bs-border-color, #e2e7ef));
  box-shadow: 0 4px 14px #20385a0a;
}
.abp-file-preview {
  display: grid;
  place-items: center;
  height: 6rem;
  margin: 0.3rem 0.3rem 0;
  border-radius: 0.35rem;
  background: var(--bs-tertiary-bg, #f5f7fa);
}
.abp-file-preview :deep(.abp-file-glyph) {
  width: 3.2rem;
  height: 4rem;
  font-size: 1.25rem;
}
.abp-file-preview :deep(.abp-file-glyph > i) {
  transform: translateY(-0.2rem);
}
.abp-file-preview :deep(.abp-file-glyph small) {
  display: block;
  position: absolute;
  bottom: 0.55rem;
  font-size: 0.5rem;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.abp-file-card-info {
  padding: 0.55rem 0.7rem;
}
.abp-file-card-cell {
  position: relative;
  font-size: 0.75rem;
  color: var(--bs-secondary-color, #697586);
  overflow-wrap: anywhere;
}
.abp-file-card-cell[data-prop='name'] {
  position: static;
  font-size: 0.875rem;
  color: var(--bs-body-color, #25314a);
}
.abp-file-cards:not(.abp-file-folders) :deep(.abp-file-name > .abp-file-glyph) {
  display: none;
}
.abp-file-card :deep(.abp-file-link),
.abp-file-card :deep(.abp-file-label) {
  display: block;
  padding-block: 0;
  line-height: 1.25;
}
.abp-file-cards:not(.abp-file-folders) :deep(.abp-file-link),
.abp-file-cards:not(.abp-file-folders) :deep(.abp-file-label) {
  min-height: 2.5em;
}
.abp-file-card :deep(.abp-file-link::after) {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 0.5rem;
}
.abp-file-card :deep(.abp-file-link:hover) {
  text-decoration: none;
}
.abp-file-card-actions {
  position: absolute;
  inset-inline-end: 0.3rem;
  top: 0.3rem;
}
.abp-file-card-value {
  position: relative;
  z-index: 1;
  border: 0;
  background: transparent;
  color: var(--bs-link-color, #416bc5);
}
.abp-file-folders {
  grid-template-columns: repeat(auto-fill, minmax(176px, 1fr));
}
.abp-file-folders .abp-file-card {
  display: flex;
  align-items: center;
  min-height: 3rem;
  background: var(--bs-tertiary-bg, #f6f8fb);
  border-color: transparent;
}
.abp-file-folders .abp-file-card-info {
  width: 100%;
  padding-inline-end: 2rem;
}
.abp-file-folders :deep(.abp-file-name) {
  gap: 0.45rem;
}
.abp-file-folders :deep(.abp-file-glyph) {
  width: 1.4rem;
  height: 1.6rem;
}
.abp-file-folders .abp-file-card-actions {
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
}
.abp-file-folders .abp-file-card-cell[data-prop='size']:empty {
  display: none;
}
.abp-file-empty {
  display: grid;
  justify-items: center;
  gap: 0.45rem;
  padding: 2.7rem 0.6rem;
  text-align: center;
  color: var(--bs-secondary-color, #697586);
}
.abp-file-empty h2 {
  font-size: 1rem;
  color: var(--bs-body-color, #25314a);
  margin: 0;
}
.abp-file-empty p {
  max-width: 22rem;
  font-size: 0.88rem;
  margin-bottom: 0.5rem;
}
.abp-file-empty-art {
  display: grid;
  place-items: center;
  width: 3.6rem;
  height: 3.6rem;
  border-radius: 1.2rem;
  background: var(--bs-primary-bg-subtle, #edf3fc);
  color: var(--bs-primary, #416bc5);
  font-size: 1.65rem;
  margin-bottom: 0.45rem;
}
.abp-file-error {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-block: 2rem;
}
@media (max-width: 640px) {
  .abp-file-controls {
    gap: 0.6rem;
    margin-bottom: 1rem;
  }
  .abp-file-search {
    padding: 0.65rem 0.75rem;
    gap: 0.6rem;
  }
  .abp-file-views button {
    width: 2rem;
  }
  .abp-file-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem;
  }
  .abp-file-card-info {
    padding: 0.5rem 0.65rem;
  }
  .abp-file-card :deep(.abp-file-name) {
    gap: 0.35rem;
  }
  .abp-file-card-actions {
    inset-inline-end: 0.1rem;
  }
  .abp-file-empty {
    padding: 3rem 0.5rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .abp-file-card {
    transition: none;
  }
}
</style>

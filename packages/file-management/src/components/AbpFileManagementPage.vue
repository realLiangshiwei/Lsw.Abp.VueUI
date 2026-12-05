<template>
  <section
    v-if="allowed"
    class="abp-file-workspace"
    :aria-busy="busy"
    :aria-label="$t('FileManagement::Menu:FileManagement')"
  >
    <aside
      class="abp-file-sidebar"
      :class="{ 'abp-file-sidebar-open': foldersVisible }"
      :aria-label="$t('FileManagement::AllFiles')"
    >
      <div class="abp-file-sidebar-heading">
        <strong>{{ $t('::FileManagementUi:Folders') }}</strong>
        <AbpButton
          variant="link"
          class="abp-file-refresh"
          :disabled="treeBusy"
          :aria-label="$t('AbpUi::Refresh')"
          @click="refreshTree"
          ><i class="bi bi-arrow-clockwise" aria-hidden="true"
        /></AbpButton>
      </div>
      <div class="abp-file-tree">
        <AbpTree
          :items="tree"
          :model-value="folderId ?? ROOT_ID"
          :expanded="expanded"
          :disabled="busy || uncertain"
          draggable
          :aria-label="$t('FileManagement::AllFiles')"
          @update:model-value="selectFolder($event === ROOT_ID ? null : $event)"
          @update:expanded="expand"
          @move="moveFromTree"
        >
          <template #icon="{ expanded: isExpanded }"
            ><i :class="isExpanded ? 'bi bi-folder2-open' : 'bi bi-folder2'" aria-hidden="true"
          /></template>
          <template #actions="{ node }">
            <AbpGridActions
              v-if="directoryMap.has(node.id)"
              :record="node"
              :actions="treeActions(node.id)"
              :aria-label="`${$t('AbpUi::Actions')}: ${node.label}`"
              ><template #trigger><i class="bi bi-three-dots" aria-hidden="true" /></template
            ></AbpGridActions>
          </template>
        </AbpTree>
        <p v-if="treeError" role="alert">
          {{ $t('AbpUi::ErrorLoadingDatatable') }}
          <AbpButton variant="link" @click="refreshTree">{{ $t('AbpUi::Refresh') }}</AbpButton>
        </p>
      </div>
      <div class="abp-file-storage">
        <template v-if="storage">
          <div>
            <i class="bi bi-device-hdd" aria-hidden="true" />
            {{
              $t(
                'FileManagement::StorageSizeUsage',
                storage.formattedUsedSize ?? formatFileSize(storage.totalUsedSize),
                storage.formattedMaxSize ?? formatFileSize(storage.maxStorageSize),
              )
            }}
          </div>
          <progress
            v-if="storage.maxStorageSize > 0"
            :value="storage.totalUsedSize"
            :max="storage.maxStorageSize"
            :aria-label="
              $t(
                'FileManagement::StorageSizeUsage',
                formatFileSize(storage.totalUsedSize),
                formatFileSize(storage.maxStorageSize),
              )
            "
          />
        </template>
        <p v-if="storageError" role="alert">
          {{ $t('AbpUi::ErrorLoadingDatatable') }}
          <AbpButton variant="link" @click="refreshStorage">{{ $t('AbpUi::Refresh') }}</AbpButton>
        </p>
      </div>
    </aside>
    <main class="abp-file-main" @dragover="dragOver" @dragleave="dragLeave" @drop.prevent="drop">
      <header class="abp-file-header">
        <div class="abp-file-location">
          <button
            ref="folderToggle"
            type="button"
            class="abp-file-folders-toggle"
            :aria-label="$t('::FileManagementUi:Folders')"
            :aria-expanded="foldersVisible"
            @click="foldersVisible = !foldersVisible"
          >
            <i class="bi bi-layout-sidebar" aria-hidden="true" />
          </button>
          <nav class="abp-file-path" :aria-label="$t('FileManagement::Menu:FileManagement')">
            <h1 v-if="!folderId" aria-current="page">{{ $t('FileManagement::AllFiles') }}</h1>
            <template v-else>
              <button
                type="button"
                :aria-label="$t('FileManagement::GoUpFolder')"
                :title="$t('FileManagement::GoUpFolder')"
                @click="navigate(path.at(-2)?.id ?? null)"
              >
                <i class="bi bi-arrow-left" aria-hidden="true" />
              </button>
              <button type="button" @click="navigate(null)">
                {{ $t('FileManagement::AllFiles') }}
              </button>
              <template v-for="(folder, index) in path" :key="folder.id">
                <i class="bi bi-chevron-right" aria-hidden="true" />
                <h1 v-if="index === path.length - 1" aria-current="page" :title="folder.name">
                  {{ folder.name }}
                </h1>
                <button v-else type="button" :title="folder.name" @click="navigate(folder.id)">
                  {{ folder.name }}
                </button>
              </template>
            </template>
          </nav>
        </div>
        <div class="abp-file-header-actions">
          <AbpButton
            v-if="canCreate(false)"
            class="abp-file-header-button"
            variant="secondary"
            outline
            @click="openDialog('create')"
            ><i class="bi bi-folder-plus" aria-hidden="true" />{{
              $t('FileManagement::CreateFolder')
            }}</AbpButton
          >
          <AbpButton v-if="canCreate(true)" class="abp-file-header-button" @click="openUpload()"
            ><i class="bi bi-plus-lg" aria-hidden="true" />{{
              $t('FileManagement::UploadFiles')
            }}</AbpButton
          >
        </div>
      </header>
      <p v-if="uncertain" role="alert" class="abp-file-recovery">
        {{ $t('AbpUi::ErrorLoadingDatatable') }}
        <AbpButton variant="secondary" @click="recover">{{ $t('AbpUi::Refresh') }}</AbpButton>
      </p>
      <AbpReplaceable :replaceable-key="Keys.FolderContent"
        ><AbpFileFolderContent :key="context"
      /></AbpReplaceable>
      <div v-if="dragging" class="abp-file-drop" role="status">
        <i class="bi bi-cloud-arrow-up" aria-hidden="true" />{{ $t('FileManagement::DropHint') }}
      </div>
    </main>
    <AbpFileOperationModal
      v-if="dialog && dialog !== 'permissions'"
      :key="`${context}:${dialog}:${target?.id ?? ''}`"
    />
    <AbpResourcePermissionManagement
      v-if="dialog === 'permissions' && target"
      :key="`${context}:${target.id}`"
      v-model:visible="permissionsVisible"
      :resource-name="
        target.isDirectory
          ? 'Volo.FileManagement.DirectoryDescriptor'
          : 'Volo.FileManagement.FileDescriptor'
      "
      :resource-key="target.id ?? ''"
      :resource-display-name="target.name"
      :context-key="context"
      :signal="signal()"
      @saved="changed"
    />
    <AbpFileUploadModal v-if="uploadVisible" :key="context" />
  </section>
</template>

<script setup lang="ts">
import { AbpGridActions, EXTENSIONS_IDENTIFIER, type RowAction } from '@lsw-abpvue/components';
import { AbpReplaceable, provideAbp } from '@lsw-abpvue/core';
import { AbpResourcePermissionManagement } from '@lsw-abpvue/permission-management';
import { AbpButton, AbpTree, type AbpTreeNode } from '@lsw-abpvue/theme-shared';
import { computed, ref, useTemplateRef, watch } from 'vue';
import { FileManagementComponents as Keys } from '../enums/components.js';
import { fileManagementExtensionsResolver } from '../resolvers/extensions.resolver.js';
import { FILE_MANAGEMENT_WORKSPACE } from '../tokens/workspace.token.js';
import { formatFileSize } from '../utils/files.js';
import { ROOT_ID, useFileManagement } from '../utils/use-file-management.js';
import AbpFileFolderContent from './AbpFileFolderContent.vue';
import AbpFileOperationModal from './AbpFileOperationModal.vue';
import AbpFileUploadModal from './AbpFileUploadModal.vue';

const workspace = useFileManagement();
const {
  allowed,
  context,
  signal,
  folderId,
  path,
  tree,
  expanded,
  treeBusy,
  treeError,
  storage,
  storageError,
  directoryMap,
  dialog,
  target,
  uploadVisible,
  busy,
  uncertain,
  canCreate,
  openDialog,
  openUpload,
  refreshTree,
  refreshStorage,
  expand,
  navigate,
  recover,
  changed,
} = workspace;
const injector = provideAbp([
  { provide: FILE_MANAGEMENT_WORKSPACE, useValue: workspace },
  { provide: EXTENSIONS_IDENTIFIER, useValue: Keys.FolderContent },
]);
injector.runInContext(fileManagementExtensionsResolver);
watch(context, () => injector.runInContext(fileManagementExtensionsResolver), { flush: 'sync' });
const permissionsVisible = computed({
  get: () => dialog.value === 'permissions',
  set: value => {
    if (!value) dialog.value = undefined;
  },
});
const dragging = ref(false);
const foldersVisible = ref(false);
const folderToggle = useTemplateRef<HTMLButtonElement>('folderToggle');
function selectFolder(id: string | null): void {
  navigate(id);
  if (foldersVisible.value) folderToggle.value?.focus();
  foldersVisible.value = false;
}

function treeActions(id: string): RowAction<AbpTreeNode>[] {
  const info = directoryMap.value.get(id);
  if (!info) return [];
  const record = workspace.asRecord(info);
  return [
    ...(canCreate(false, info)
      ? [
          {
            text: 'FileManagement::CreateFolder',
            action: () => openDialog('create', undefined, id),
          },
        ]
      : []),
    ...(['rename', 'move', 'permissions'] as const)
      .filter(kind => workspace.can(kind === 'rename' ? 'edit' : kind, record))
      .map(kind => ({
        text: `FileManagement::${kind === 'rename' ? 'Rename' : kind === 'move' ? 'Move' : 'Permissions'}`,
        action: () => openDialog(kind, record),
      })),
    ...(workspace.can('delete', record)
      ? [{ text: 'AbpUi::Delete', action: () => workspace.remove(record) }]
      : []),
  ];
}
function moveFromTree(id: string, destination: string): void {
  const info = directoryMap.value.get(id);
  if (!info) return;
  openDialog('move', workspace.asRecord(info));
  workspace.moveToId.value = destination === ROOT_ID ? null : destination;
}
function dragOver(event: DragEvent): void {
  if (!canCreate(true) || !event.dataTransfer?.types.includes('Files')) return;
  event.preventDefault();
  dragging.value = true;
}
function dragLeave(event: DragEvent): void {
  if (
    !(event.currentTarget instanceof Element) ||
    !(event.relatedTarget instanceof Node) ||
    !event.currentTarget.contains(event.relatedTarget)
  )
    dragging.value = false;
}
function drop(event: DragEvent): void {
  dragging.value = false;
  if (event.dataTransfer?.files.length) openUpload(Array.from(event.dataTransfer.files));
}
</script>

<style src="../styles/style.css"></style>

<style scoped>
.abp-file-sidebar,
.abp-file-main {
  border: 1px solid var(--bs-border-color, #e6eaf1);
  border-radius: 0.85rem;
  background: var(--abp-file-surface);
}
.abp-file-sidebar {
  position: sticky;
  top: 1rem;
  z-index: 2;
  align-self: start;
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: calc(100dvh - 11rem);
  min-height: 12rem;
  padding: 1.2rem 0.75rem 1rem;
}
.abp-file-sidebar-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.25rem 0.75rem 1rem;
  color: var(--bs-secondary-color, #697586);
  font-size: 0.8rem;
}
.abp-file-refresh {
  border: 0;
  background: transparent;
  color: inherit;
}
.abp-file-tree {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.abp-file-tree :deep([role='treeitem']) {
  min-height: 2.6rem;
  border-radius: 0.6rem;
  font-size: 0.85rem;
}
.abp-file-tree :deep([role='treeitem'][aria-selected='true']) {
  background: var(--bs-primary-bg-subtle, #e8effc);
}
.abp-file-tree :deep(.bi-folder2),
.abp-file-tree :deep(.bi-folder2-open) {
  color: #6994c9;
}
.abp-file-storage {
  flex-shrink: 0;
  padding: 1rem 0.75rem 0.25rem;
  font-size: 0.75rem;
  color: var(--bs-secondary-color, #697586);
  overflow-wrap: anywhere;
}
.abp-file-storage progress {
  width: 100%;
  height: 4px;
  margin-top: 0.75rem;
  accent-color: var(--bs-primary, #416bc5);
  border: 0;
  border-radius: 1rem;
}
.abp-file-storage progress::-webkit-progress-bar {
  background: var(--bs-border-color, #e1e7ef);
  border-radius: 1rem;
}
.abp-file-storage progress::-webkit-progress-value {
  background: var(--bs-primary, #416bc5);
  border-radius: 1rem;
}
.abp-file-main {
  position: relative;
  min-width: 0;
  padding: 1.2rem;
}
.abp-file-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  margin-bottom: 1.05rem;
}
.abp-file-location {
  display: flex;
  align-items: center;
  min-width: 0;
  flex: 1;
}
.abp-file-path {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  overflow-x: auto;
  white-space: nowrap;
  min-width: 0;
}
.abp-file-path h1 {
  margin: 0;
  max-width: 20rem;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: clamp(1.1rem, 1.5vw, 1.25rem);
  font-weight: 600;
  letter-spacing: -0.025em;
}
.abp-file-path button {
  border: 0;
  background: transparent;
  color: var(--bs-secondary-color, #697586);
  padding: 0.3rem;
  max-width: 10rem;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 0;
  font-size: 0.85rem;
}
.abp-file-path > i {
  font-size: 0.55rem;
  color: var(--bs-secondary-color, #697586);
}
.abp-file-header-actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.5rem;
}
.abp-file-header-button {
  min-height: 2rem;
  border-radius: 0.4rem;
  font-size: 0.8125rem;
  padding: 0.4rem 0.6rem;
}
.abp-file-folders-toggle {
  display: none;
}
:dir(rtl) .abp-file-path > i,
:dir(rtl) .abp-file-path button > i {
  display: inline-block;
  transform: rotate(180deg);
}
.abp-file-drop {
  position: absolute;
  inset: 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  background: color-mix(in srgb, var(--bs-body-bg, #fff) 95%, transparent);
  border: 2px dashed var(--bs-primary, #416bc5);
  border-radius: 1rem;
  color: var(--bs-primary, #416bc5);
  pointer-events: none;
  z-index: 2;
  font-size: 1.2rem;
}
.abp-file-drop i {
  font-size: 3rem;
}
.abp-file-recovery {
  padding: 0.75rem;
  background: var(--bs-warning-bg-subtle, #fff4d9);
  border-radius: 0.5rem;
}
@media (max-width: 1100px) {
  .abp-file-main {
    padding: 0.9rem;
  }
}
@media (max-width: 850px) {
  .abp-file-workspace {
    grid-template-columns: 170px minmax(0, 1fr);
  }
  .abp-file-main {
    padding: 0.75rem;
  }
  .abp-file-header-actions {
    width: 100%;
  }
}
@media (max-width: 640px) {
  .abp-file-workspace {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .abp-file-sidebar,
  .abp-file-main {
    border-radius: 0.75rem;
  }
  .abp-file-sidebar {
    position: static;
    display: none;
    order: 1;
    align-self: stretch;
    height: auto;
    min-height: 0;
    padding: 0.5rem;
  }
  .abp-file-sidebar-open {
    display: flex;
  }
  .abp-file-main {
    order: 2;
    padding: 0.75rem;
  }
  .abp-file-header {
    margin-bottom: 0.75rem;
  }
  .abp-file-location {
    gap: 0.5rem;
  }
  .abp-file-folders-toggle {
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    flex-shrink: 0;
    border: 0;
    border-radius: 0.4rem;
    background: transparent;
    color: var(--bs-secondary-color, #697586);
  }
  .abp-file-tree {
    max-height: 15rem;
  }
  .abp-file-storage {
    padding-top: 1rem;
  }
  .abp-file-header-button {
    flex: 1;
    min-height: 2.5rem;
    justify-content: center;
    padding-inline: 0.65rem;
  }
}
</style>

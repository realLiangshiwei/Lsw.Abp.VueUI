<template>
  <AbpModal
    v-model:visible="visible"
    :busy="saving"
    :suppress-unsaved-changes-warning="kind === 'move' || kind === 'share'"
  >
    <template #header>{{ title }}</template>
    <p v-if="loading" role="status">{{ $t('AbpUi::LoadingWithThreeDot') }}</p>
    <p v-else-if="readError" role="alert">
      {{ $t('AbpUi::ErrorLoadingDatatable') }}
      <AbpButton variant="secondary" @click="load">{{ $t('AbpUi::Refresh') }}</AbpButton>
    </p>
    <form v-else :id="formId" @submit.prevent="save">
      <template v-if="kind === 'create' || kind === 'rename'">
        <p v-if="kind === 'rename'" class="abp-file-caption">
          {{ $t('FileManagement::CurrentName') }}: {{ originalName }}
        </p>
        <AbpFormField :label="$t('FileManagement::Name')" required :errors="validationErrors"
          ><template #default="field"
            ><AbpInput
              :id="field.id"
              v-model="name"
              :aria-describedby="field.describedBy"
              :invalid="field.invalid"
              :disabled="saving || unknown"
              autocomplete="off" /></template
        ></AbpFormField>
      </template>
      <template v-else-if="kind === 'move'">
        <p class="abp-file-caption">{{ originalName }}</p>
        <p class="abp-file-warning">
          <i class="bi bi-shield-lock" aria-hidden="true" />
          {{ $t('FileManagement::MovePermissionWarning') }}
        </p>
        <nav class="abp-file-destination" :aria-label="$t('FileManagement::MoveToUnder')">
          <button type="button" @click="browse(null)">
            {{ $t('FileManagement::Root') }}</button><template
            v-for="folder in destinationPath"
            :key="folder.id"
            ><span aria-hidden="true">/</span
            ><button type="button" @click="browse(folder.id)">{{ folder.name }}</button></template
          >
        </nav>
        <p v-if="destinationLoading" role="status">{{ $t('AbpUi::LoadingWithThreeDot') }}</p>
        <p v-else-if="destinationError" role="alert">
          {{ $t('AbpUi::ErrorLoadingDatatable') }}
          <AbpButton variant="secondary" @click="browse(destinationId)">{{
            $t('AbpUi::Refresh')
          }}</AbpButton>
        </p>
        <div v-else class="abp-file-destinations">
          <button
            v-if="destinationId"
            type="button"
            @click="browse(destinationPath.at(-2)?.id ?? null)"
          >
            <i class="bi bi-arrow-up" aria-hidden="true" /> {{ $t('FileManagement::GoUpFolder') }}
          </button>
          <button
            v-for="folder in destinations"
            :key="folder.id"
            type="button"
            :disabled="folder.id === target?.id"
            @click="browse(folder.id)"
          >
            <i class="bi bi-folder2" aria-hidden="true" /><span>{{ folder.name }}</span
            ><i class="bi bi-chevron-right" aria-hidden="true" />
          </button>
          <p v-if="!destinations.length">{{ $t('FileManagement::ThereIsNoDirectory') }}</p>
        </div>
      </template>
      <template v-else-if="kind === 'share'">
        <p class="abp-file-warning">{{ $t('FileManagement::ShareWarning') }}</p>
        <AbpToggle
          v-model="shared"
          variant="switch"
          :label="$t('FileManagement::EnableFileShare')"
          :disabled="saving || unknown"
        />
        <AbpFormField v-if="shareLink" :label="$t('FileManagement::SharedLink')"
          ><template #default="field"
            ><AbpInput :id="field.id" :model-value="shareLink" readonly /></template
        ></AbpFormField>
        <AbpButton v-if="shareLink" variant="secondary" @click="copyLink">{{
          $t('FileManagement::CopyLink')
        }}</AbpButton>
        <p v-if="copyFallback" role="status">
          {{ $t('FileManagement::CopyLinkToClipboardFallback') }}
        </p>
      </template>
      <p v-if="unknown" role="alert">
        {{ $t('AbpUi::ErrorLoadingDatatable') }}
        <AbpButton variant="secondary" @click="recover">{{ $t('AbpUi::Refresh') }}</AbpButton>
      </p>
    </form>
    <template #footer="{ close }">
      <AbpButton variant="secondary" :disabled="saving" @click="close">{{
        $t('AbpUi::Cancel')
      }}</AbpButton>
      <AbpButton
        :disabled="
          loading ||
          readError ||
          saving ||
          unknown ||
          (kind === 'move'
            ? !canMoveHere
            : kind === 'share'
              ? shared === savedShared
              : !name.trim())
        "
        :loading="saving"
        :form="formId"
        type="submit"
        >{{ $t(kind === 'move' ? 'FileManagement::MoveHere' : 'AbpUi::Save') }}</AbpButton
      >
    </template>
  </AbpModal>
</template>

<script setup lang="ts">
import {
  AbpHttpError,
  EnvironmentService,
  inject,
  LocalizationService,
  WindowService,
} from '@lsw-abpvue/core';
import { FileManagementPolicyNames as Policy } from '@lsw-abpvue/file-management/config';
import {
  DirectoryDescriptorService,
  FileDescriptorService,
  type DirectoryDescriptorInfoDto,
} from '@lsw-abpvue/file-management/proxy';
import {
  AbpButton,
  AbpFormField,
  AbpInput,
  AbpModal,
  AbpToggle,
  HttpErrorHandlerService,
  ToasterService,
} from '@lsw-abpvue/theme-shared';
import { computed, onScopeDispose, ref, shallowRef, useId } from 'vue';
import { FILE_MANAGEMENT_WORKSPACE } from '../tokens/workspace.token.js';
import { encodeShareToken, uncertainWrite } from '../utils/files.js';

const workspace = inject(FILE_MANAGEMENT_WORKSPACE);
const { dialog, target, createParentId, moveToId } = workspace;
const kind = dialog.value;
const directories = inject(DirectoryDescriptorService);
const files = inject(FileDescriptorService);
const errors = inject(HttpErrorHandlerService);
const toaster = inject(ToasterService);
const localization = inject(LocalizationService);
const environment = inject(EnvironmentService);
const platform = inject(WindowService);
const controller = new AbortController();
const signal = AbortSignal.any([controller.signal, workspace.signal()]);
onScopeDispose(() => controller.abort());
const visible = computed({
  get: () => Boolean(dialog.value),
  set: value => {
    if (!value) dialog.value = undefined;
  },
});
const title = computed(() =>
  localization.t(
    `FileManagement::${kind === 'create' ? 'CreateFolder' : kind === 'rename' ? 'Rename' : kind === 'move' ? 'Move' : 'Share'}`,
  ),
);
const formId = useId();
const name = ref('');
const originalName = ref(target.value?.name ?? '');
const stamp = ref<string>();
const oldParent = ref<string | null>(null);
const loading = ref(false);
const readError = ref(false);
const saving = ref(false);
const unknown = ref(false);
const validationErrors = ref<string[]>([]);
const shared = ref(false);
const savedShared = ref(false);
const shareToken = ref<string>();
const copyFallback = ref(false);
const shareLink = computed(() =>
  shared.value && savedShared.value && shareToken.value
    ? `${environment.getApiUrl('FileManagement').replace(/\/$/, '')}/api/file-management/file-descriptor/share?shareToken=${encodeShareToken(shareToken.value)}`
    : '',
);
const destinationId = ref<string | null>(null);
const destinationPath = shallowRef<DirectoryDescriptorInfoDto[]>([]);
const destinations = shallowRef<DirectoryDescriptorInfoDto[]>([]);
const destinationLoading = ref(false);
const destinationError = ref(false);
let browseController: AbortController | undefined;
const canMoveHere = computed(
  () =>
    !destinationLoading.value &&
    !destinationError.value &&
    destinationId.value !== oldParent.value &&
    !destinationPath.value.some(item => item.id === target.value?.id) &&
    (Boolean(destinationPath.value.at(-1)?.canAdd) ||
      workspace.permission.isGranted(
        target.value?.isDirectory ? Policy.DirectoryDescriptorCreate : Policy.FileDescriptorCreate,
      )),
);

async function browse(id: string | null): Promise<void> {
  browseController?.abort();
  browseController = new AbortController();
  const own = AbortSignal.any([signal, browseController.signal]);
  destinationLoading.value = true;
  destinationError.value = false;
  try {
    const path: DirectoryDescriptorInfoDto[] = [];
    let next = id;
    const visited = new Set<string>();
    while (next && !visited.has(next)) {
      visited.add(next);
      if (next === target.value?.id && target.value.isDirectory) return;
      const item = await directories.get(next, { signal: own });
      const siblings = await directories.getList(item.parentId ?? null, { signal: own });
      const info = siblings.items.find(folder => folder.id === next);
      if (!info) return;
      path.unshift(info);
      next = item.parentId ?? null;
    }
    const result = await directories.getList(id, { signal: own });
    if (!own.aborted) {
      destinationId.value = id;
      destinationPath.value = path;
      destinations.value = result.items;
    }
  } catch {
    if (!own.aborted) destinationError.value = true;
  } finally {
    if (!own.aborted) destinationLoading.value = false;
  }
}

async function load(): Promise<void> {
  if (kind === 'create') return;
  const record = target.value;
  if (!record?.id) return;
  loading.value = true;
  readError.value = false;
  try {
    const descriptor = await (record.isDirectory ? directories : files).get(record.id, { signal });
    if (signal.aborted) return;
    originalName.value = descriptor.name ?? '';
    name.value = descriptor.name ?? '';
    stamp.value = descriptor.concurrencyStamp;
    oldParent.value =
      'parentId' in descriptor
        ? (descriptor.parentId ?? null)
        : 'directoryId' in descriptor
          ? (descriptor.directoryId ?? null)
          : null;
    if ('shared' in descriptor) {
      shared.value = descriptor.shared;
      savedShared.value = descriptor.shared;
      shareToken.value = descriptor.shareToken;
    }
    if (kind === 'move') await browse(moveToId.value);
  } catch {
    if (!signal.aborted) readError.value = true;
  } finally {
    if (!signal.aborted) loading.value = false;
  }
}

async function save(): Promise<void> {
  const record = target.value;
  if (
    saving.value ||
    loading.value ||
    readError.value ||
    unknown.value ||
    signal.aborted ||
    !workspace.allowed.value
  )
    return;
  if (
    kind === 'create'
      ? !workspace.canCreate(
          false,
          createParentId.value ? workspace.directoryMap.value.get(createParentId.value) : null,
        )
      : !record ||
        !workspace.can(kind === 'rename' ? 'edit' : kind === 'share' ? 'share' : 'move', record)
  )
    return;
  if (kind === 'move' && !canMoveHere.value) return;
  saving.value = true;
  validationErrors.value = [];
  try {
    const options = { signal, skipHandleError: true };
    if (kind === 'create')
      await directories.create({ name: name.value, parentId: createParentId.value }, options);
    else if (record?.id && kind === 'rename')
      await (record.isDirectory ? directories : files).rename(
        record.id,
        { name: name.value, concurrencyStamp: stamp.value },
        options,
      );
    else if (record?.id && kind === 'move') {
      if (record.isDirectory)
        await directories.move(
          { id: record.id, newParentId: destinationId.value, concurrencyStamp: stamp.value },
          options,
        );
      else
        await files.move(
          { id: record.id, newDirectoryId: destinationId.value, concurrencyStamp: stamp.value },
          options,
        );
    } else if (record?.id && kind === 'share') {
      await files.shareFile(record.id, shared.value, options);
      if (signal.aborted) return;
      savedShared.value = shared.value;
      shareToken.value = undefined;
      await load();
    }
    if (signal.aborted) return;
    toaster.success(
      kind === 'move' ? 'FileManagement::SuccessfullyMoved' : 'AbpUi::SavedSuccessfully',
    );
    if (kind !== 'share') dialog.value = undefined;
    void workspace.changed();
  } catch (error) {
    if (!signal.aborted) {
      unknown.value = uncertainWrite(error);
      if (error instanceof AbpHttpError)
        validationErrors.value = error.error?.validationErrors?.map(item => item.message) ?? [];
      if (error instanceof AbpHttpError) errors.handle(error);
    }
  } finally {
    if (!signal.aborted) saving.value = false;
  }
}

async function recover(): Promise<void> {
  if (kind === 'create') {
    dialog.value = undefined;
    void workspace.changed();
  } else {
    await load();
    if (!readError.value) unknown.value = false;
  }
}
async function copyLink(): Promise<void> {
  if (!shareLink.value) return;
  try {
    const clipboard = platform.nativeWindow?.navigator.clipboard;
    if (!clipboard) {
      copyFallback.value = true;
      return;
    }
    await clipboard.writeText(shareLink.value);
    if (!signal.aborted) toaster.success('FileManagement::FileSharedLinkCopied');
  } catch {
    if (!signal.aborted) copyFallback.value = true;
  }
}
void load();
</script>

<style scoped>
.abp-file-caption {
  color: var(--bs-secondary-color, #68758b);
  overflow-wrap: anywhere;
}
.abp-file-warning {
  padding: 0.85rem;
  border-radius: 8px;
  background: var(--bs-warning-bg-subtle, #fff5dd);
  font-size: 0.85rem;
}
.abp-file-destination {
  display: flex;
  gap: 0.4rem;
  overflow-x: auto;
  padding: 0.75rem 0;
}
.abp-file-destination button {
  background: none;
  border: 0;
  padding: 0;
  color: var(--bs-primary, #315efb);
  white-space: nowrap;
}
.abp-file-destinations {
  border: 1px solid var(--bs-border-color, #dfe4ed);
  border-radius: 8px;
  max-height: 20rem;
  overflow: auto;
}
.abp-file-destinations > button {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  text-align: start;
  border: 0;
  border-bottom: 1px solid var(--bs-border-color, #dfe4ed);
  background: transparent;
  padding: 0.9rem;
  color: inherit;
}
.abp-file-destinations > button > span {
  flex: 1;
  overflow-wrap: anywhere;
}
.abp-file-destinations > button:hover {
  background: var(--bs-tertiary-bg, #f7f9fc);
}
.abp-file-destinations > button:disabled {
  opacity: 0.4;
}
.abp-file-destinations p {
  padding: 1rem;
  margin: 0;
}
</style>

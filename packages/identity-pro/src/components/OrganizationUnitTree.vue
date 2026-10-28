<template>
  <div class="abp-organization-tree">
    <AbpInput
      v-model="search"
      type="search"
      :aria-label="localization.t('AbpUi::Search')"
      :placeholder="localization.t('AbpUi::Search')"
      :disabled="busy"
    />
    <div class="abp-organization-tree__tools">
      <span>{{ localization.t('AbpIdentity::OrganizationUnits{0}', String(items.length)) }}</span>
      <div>
        <AbpButton
          v-if="branchIds.length"
          variant="secondary"
          outline
          size="sm"
          :icon-class="allExpanded ? 'bi bi-arrows-collapse' : 'bi bi-arrows-expand'"
          :aria-label="localization.t('AbpIdentity::OrganizationTree')"
          :aria-expanded="allExpanded"
          :aria-controls="treeId"
          :disabled="busy || !!search.trim()"
          @click="toggleAll"
        />
        <AbpButton
          v-if="selectedId"
          variant="secondary"
          outline
          size="sm"
          icon-class="bi bi-crosshair"
          :aria-label="`${localization.t('AbpUi::Selected')}: ${selectedName}`"
          :title="`${localization.t('AbpUi::Selected')}: ${selectedName}`"
          :disabled="busy"
          @click="revealSelection"
        />
      </div>
    </div>
    <div ref="viewport" class="abp-organization-tree__viewport">
      <AbpTree
        v-if="nodes.length"
        :id="treeId"
        :items="nodes"
        :model-value="selectedId"
        :expanded="visibleExpanded"
        :aria-label="localization.t('AbpIdentity::OrganizationTree')"
        :disabled="busy"
        :draggable="manageable"
        @update:model-value="select"
        @update:expanded="updateExpanded"
        @move="moveTo"
      >
        <template #icon="{ node, expanded: nodeExpanded }">
          <i
            :class="
              node.children?.length
                ? nodeExpanded
                  ? 'bi bi-folder2-open'
                  : 'bi bi-folder2'
                : 'bi bi-building'
            "
          />
        </template>
        <template #actions="{ node }">
          <AbpGridActions
            v-if="manageable"
            class="abp-organization-tree__menu"
            :record="node"
            :actions="actionsFor(node)"
            :disabled="busy"
            :aria-label="`${localization.t('AbpUi::Actions')}: ${node.label}`"
          >
            <template #trigger><i class="bi bi-three-dots" aria-hidden="true" /></template>
          </AbpGridActions>
        </template>
      </AbpTree>
      <p v-else-if="search" class="text-body-secondary mt-3">
        {{ localization.t('AbpUi::NoDataAvailableInDatatable') }}
      </p>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useLocalization } from '@lsw-abpvue/core';
import { AbpGridActions, type RowAction } from '@lsw-abpvue/components';
import type { OrganizationUnitWithDetailsDto } from '@lsw-abpvue/identity-pro/proxy';
import { AbpButton, AbpInput, AbpTree, type AbpTreeNode } from '@lsw-abpvue/theme-shared';
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue';
import {
  organizationUnitDescendantIds,
  organizationUnitRootIds,
} from '../utils/organization-units.js';

const props = defineProps<{
  items: readonly OrganizationUnitWithDetailsDto[];
  selectedId?: string | undefined;
  manageable: boolean;
  busy: boolean;
}>();
const emit = defineEmits<{
  select: [unit: OrganizationUnitWithDetailsDto];
  edit: [unit: OrganizationUnitWithDetailsDto];
  add: [unit: OrganizationUnitWithDetailsDto];
  move: [unit: OrganizationUnitWithDetailsDto];
  moveUsers: [unit: OrganizationUnitWithDetailsDto];
  remove: [unit: OrganizationUnitWithDetailsDto];
  moveTo: [unit: OrganizationUnitWithDetailsDto, target: OrganizationUnitWithDetailsDto];
}>();
const localization = useLocalization();
const search = ref('');
const expanded = ref<string[]>([]);
const treeId = useId();
const viewport = useTemplateRef<HTMLElement>('viewport');
const collator = computed(
  () =>
    new Intl.Collator(localization.currentLang.value || 'en', {
      numeric: true,
      sensitivity: 'base',
    }),
);
let initialized = false;
const byId = computed(
  () => new Map(props.items.flatMap(unit => (unit.id ? [[unit.id, unit] as const] : []))),
);
const childrenByParent = computed(() => {
  const result = new Map<string, string[]>();
  for (const unit of props.items) {
    if (!unit.id || !unit.parentId) continue;
    const children = result.get(unit.parentId) ?? [];
    children.push(unit.id);
    result.set(unit.parentId, children);
  }
  return result;
});
const roots = computed(() => organizationUnitRootIds(props.items));
const branchIds = computed(() => [...childrenByParent.value.keys()]);
const allExpanded = computed(() => branchIds.value.every(id => expanded.value.includes(id)));
const selectedName = computed(() => byId.value.get(props.selectedId ?? '')?.displayName ?? '');
function compare(first: string, second: string): number {
  return collator.value.compare(
    byId.value.get(first)?.displayName ?? '',
    byId.value.get(second)?.displayName ?? '',
  );
}
const nodes = computed(() => {
  const term = search.value.trim().toLocaleLowerCase();
  function build(
    id: string,
    ancestors: Set<string>,
    includeSubtree = false,
  ): AbpTreeNode | undefined {
    const unit = byId.value.get(id);
    if (!unit || ancestors.has(id)) return undefined;
    const seen = new Set(ancestors).add(id);
    const label = unit.displayName ?? '';
    const matches = includeSubtree || !term || label.toLocaleLowerCase().includes(term);
    const children = [...(childrenByParent.value.get(id) ?? [])].sort(compare).flatMap(child => {
      const item = build(child, seen, matches);
      return item ? [item] : [];
    });
    if (!matches && !children.length) return undefined;
    return { id, label, ...(children.length ? { children } : {}) };
  }
  return [...roots.value].sort(compare).flatMap(id => {
    const node = build(id, new Set());
    return node ? [node] : [];
  });
});
const visibleExpanded = computed(() => {
  if (!search.value.trim()) return expanded.value;
  const result: string[] = [];
  function collect(items: readonly AbpTreeNode[]): void {
    for (const item of items)
      if (item.children?.length) {
        result.push(item.id);
        collect(item.children);
      }
  }
  collect(nodes.value);
  return result;
});
watch(
  roots,
  value => {
    if (!initialized && value.size) {
      expanded.value = [...value];
      initialized = true;
    } else expanded.value = expanded.value.filter(id => byId.value.has(id));
  },
  { immediate: true },
);
function updateExpanded(value: string[]): void {
  if (!search.value.trim()) expanded.value = value;
}
function select(id: string): void {
  const unit = byId.value.get(id);
  if (unit) emit('select', unit);
}
function toggleAll(): void {
  expanded.value = allExpanded.value ? [] : [...branchIds.value];
}
function revealSelection(): void {
  search.value = '';
  const ancestors = new Set(expanded.value);
  let unit = byId.value.get(props.selectedId ?? '');
  const visited = new Set<string>();
  while (unit?.parentId && !visited.has(unit.parentId)) {
    visited.add(unit.parentId);
    ancestors.add(unit.parentId);
    unit = byId.value.get(unit.parentId);
  }
  expanded.value = [...ancestors];
  void nextTick(() => {
    viewport.value
      ?.querySelector<HTMLElement>('[role="treeitem"][aria-selected="true"]')
      ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  });
}
watch(
  () => props.selectedId,
  () => {
    function contains(items: readonly AbpTreeNode[]): boolean {
      return items.some(node => node.id === props.selectedId || contains(node.children ?? []));
    }
    if (!search.value.trim() || !contains(nodes.value)) revealSelection();
  },
  { flush: 'post' },
);

function actionsFor(node: AbpTreeNode): RowAction<AbpTreeNode>[] {
  return [
    { text: 'AbpUi::Edit', icon: 'bi bi-pencil', action: () => act('edit', node.id) },
    {
      text: 'AbpIdentity::AddSubUnit',
      icon: 'bi bi-folder-plus',
      action: () => act('add', node.id),
    },
    {
      text: localization.t('AbpIdentity::MoveOrganizationUnit', node.label),
      icon: 'bi bi-arrow-left-right',
      action: () => act('move', node.id),
    },
    {
      text: 'AbpIdentity::MoveAllUsers',
      icon: 'bi bi-people',
      action: () => act('moveUsers', node.id),
    },
    {
      text: 'AbpUi::Delete',
      icon: 'bi bi-trash',
      btnClass: 'text-danger',
      action: () => act('remove', node.id),
    },
  ];
}
function act(action: 'edit' | 'add' | 'move' | 'moveUsers' | 'remove', id: string): void {
  const unit = byId.value.get(id);
  if (!unit) return;
  if (action === 'edit') emit('edit', unit);
  else if (action === 'add') emit('add', unit);
  else if (action === 'move') emit('move', unit);
  else if (action === 'moveUsers') emit('moveUsers', unit);
  else emit('remove', unit);
}
function moveTo(sourceId: string, targetId: string): void {
  const source = byId.value.get(sourceId);
  const target = byId.value.get(targetId);
  if (
    !props.manageable ||
    props.busy ||
    !source ||
    !target ||
    organizationUnitDescendantIds(props.items, sourceId).has(targetId)
  )
    return;
  emit('moveTo', source, target);
}
</script>
<style scoped>
.abp-organization-tree {
  display: flex;
  flex-direction: column;
  min-height: 0;
  gap: 0.75rem;
}
.abp-organization-tree__tools,
.abp-organization-tree__tools > div {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}
.abp-organization-tree__tools {
  justify-content: space-between;
  font-size: 0.75rem;
  color: var(--bs-secondary-color);
}
.abp-organization-tree__tools :deep(.btn) {
  width: 1.75rem;
  height: 1.75rem;
  display: grid;
  place-items: center;
  padding: 0;
  border-color: transparent;
}
.abp-organization-tree__viewport {
  flex: 1;
  min-height: 0;
  overflow: auto;
  scrollbar-gutter: stable;
  overscroll-behavior: contain;
}
.abp-organization-tree__menu :deep(summary) {
  display: grid;
  place-items: center;
  width: 1.75rem;
  padding: 0;
  border: 0;
  background: transparent;
}
.abp-organization-tree__menu :deep(summary)::after {
  display: none;
}
.abp-organization-tree__menu :deep(summary):hover {
  background: var(--bs-tertiary-bg);
}
</style>

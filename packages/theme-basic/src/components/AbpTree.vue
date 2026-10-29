<script setup lang="ts">
import type {
  AbpTreeEmits,
  AbpTreeNode,
  AbpTreeProps,
  AbpTreeSlots,
} from '@lsw-abpvue/theme-shared';
import { TreeItem, TreeRoot } from 'reka-ui';
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue';
import { useDirection } from '../services/direction.service.js';
import { defined } from '../utils/defined.js';

const props = defineProps<AbpTreeProps>();
const emit = defineEmits<AbpTreeEmits>();
defineSlots<AbpTreeSlots>();
const { direction } = useDirection();
const internalExpanded = ref<string[]>([]);
const dragging = ref<string>();
const dropTarget = ref<string>();
const expanded = computed(() => [...(props.expanded ?? internalExpanded.value)]);
const root = useTemplateRef<{ $el: HTMLElement }>('tree');
const branches = computed(() => {
  const result = new Map<string, { last: boolean; continuations: boolean[] }>();
  function visit(items: readonly AbpTreeNode[], continuations: boolean[]): void {
    items.forEach((node, index) => {
      const last = index === items.length - 1;
      result.set(node.id, { last, continuations });
      visit(node.children ?? [], [...continuations, !last]);
    });
  }
  visit(props.items, []);
  return result;
});
watch(
  [() => props.modelValue, () => props.items, expanded],
  async () => {
    await nextTick();
    root.value?.$el
      ?.querySelector<HTMLElement>('[role="treeitem"][aria-selected="true"]')
      ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  },
  { flush: 'post' },
);

function find(nodes: readonly AbpTreeNode[], id: string | undefined): AbpTreeNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    const child = find(node.children ?? [], id);
    if (child) return child;
  }
  return undefined;
}
const selected = computed(() => find(props.items, props.modelValue));
const keyOf = (node: AbpTreeNode) => node.id;
const childrenOf = (node: AbpTreeNode) => (node.children?.length ? [...node.children] : undefined);
function select(node: AbpTreeNode | undefined): void {
  if (node) emit('update:modelValue', node.id);
}
function expand(ids: string[]): void {
  internalExpanded.value = ids;
  emit('update:expanded', ids);
}
function start(event: DragEvent, node: AbpTreeNode): void {
  if (!props.draggable || props.disabled || !event.dataTransfer) return;
  dragging.value = node.id;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', node.id);
}
function canDrop(node: AbpTreeNode): boolean {
  const source = find(props.items, dragging.value);
  return (
    !!props.draggable &&
    !props.disabled &&
    !!source &&
    source.id !== node.id &&
    !find(source.children ?? [], node.id)
  );
}
function over(event: DragEvent, node: AbpTreeNode): void {
  if (!canDrop(node)) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  dropTarget.value = node.id;
}
function drop(event: DragEvent, node: AbpTreeNode): void {
  if (!canDrop(node) || !dragging.value) return;
  event.preventDefault();
  emit('move', dragging.value, node.id);
  dragging.value = undefined;
  dropTarget.value = undefined;
}
function end(): void {
  dragging.value = undefined;
  dropTarget.value = undefined;
}
function revealFocused(event: FocusEvent): void {
  const target = event.target;
  if (target instanceof HTMLElement && target.getAttribute('role') === 'treeitem')
    target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
}
</script>

<template>
  <TreeRoot
    ref="tree"
    v-slot="{ flattenItems }"
    :items="[...items]"
    :get-key="keyOf"
    :get-children="childrenOf"
    v-bind="defined({ modelValue: selected })"
    :expanded="expanded"
    :dir="direction"
    :disabled="!!disabled"
    :aria-label="ariaLabel"
    selection-behavior="replace"
    class="abp-tree"
    @update:model-value="select"
    @update:expanded="expand"
    @focusin="revealFocused"
  >
    <TreeItem
      v-for="item in flattenItems"
      :key="item._id"
      v-slot="{ isExpanded, handleToggle }"
      v-bind="item.bind"
      :aria-label="item.value.label"
      class="abp-tree__item"
      :class="{ 'abp-tree__item--drop': dropTarget === item.value.id }"
      :style="{ paddingInlineStart: `${(item.level - 1) * 1.25 + 0.5}rem` }"
      :draggable="draggable && !disabled"
      @dragstart.stop="start($event, item.value)"
      @dragover.stop="over($event, item.value)"
      @drop.stop="drop($event, item.value)"
      @dragend="end"
    >
      <template
        v-for="(continues, depth) in branches.get(item.value.id)?.continuations"
        :key="depth"
      >
        <span
          v-if="depth > 0 && continues"
          class="abp-tree__guide"
          :style="{ insetInlineStart: `${(depth - 1) * 1.25 + 1.125}rem` }"
          aria-hidden="true"
        />
      </template>
      <span
        v-if="item.level > 1"
        class="abp-tree__branch"
        :class="{ 'abp-tree__branch--last': branches.get(item.value.id)?.last }"
        :style="{ insetInlineStart: `${(item.level - 2) * 1.25 + 1.125}rem` }"
        aria-hidden="true"
      />
      <button
        v-if="item.hasChildren"
        type="button"
        tabindex="-1"
        class="abp-tree__toggle"
        :aria-label="item.value.label"
        @click.stop="handleToggle"
      >
        <i
          class="bi"
          :class="isExpanded ? 'bi-chevron-down' : 'bi-chevron-right'"
          aria-hidden="true"
        />
      </button>
      <span v-else class="abp-tree__toggle" aria-hidden="true" />
      <span class="abp-tree__icon" aria-hidden="true">
        <slot name="icon" :node="item.value" :expanded="isExpanded" :level="item.level">
          <i
            :class="
              item.hasChildren
                ? isExpanded
                  ? 'bi bi-folder2-open'
                  : 'bi bi-folder2'
                : 'bi bi-file-earmark'
            "
          />
        </slot>
      </span>
      <span class="abp-tree__label" :title="item.value.label">{{ item.value.label }}</span>
      <span class="abp-tree__actions" @click.stop @keydown.stop
        ><slot name="actions" :node="item.value"
      /></span>
    </TreeItem>
  </TreeRoot>
</template>

<style scoped>
.abp-tree {
  list-style: none;
  margin: 0;
  padding: 0;
}
.abp-tree__item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.5rem;
  padding-block: 0.3rem;
  padding-inline-end: 0.25rem;
  border-radius: var(--bs-border-radius);
  cursor: pointer;
}
.abp-tree__item:hover {
  background: var(--bs-tertiary-bg);
}
.abp-tree__item[data-selected] {
  background: var(--abp-accent-soft);
  color: var(--abp-link);
  font-weight: 600;
}
.abp-tree__item:focus-visible {
  outline: 2px solid var(--bs-primary);
  outline-offset: -2px;
}
.abp-tree__item--drop {
  box-shadow: inset 0 0 0 2px var(--bs-primary);
}
.abp-tree__toggle {
  display: grid;
  place-items: center;
  width: 1.5rem;
  height: 1.75rem;
  flex: 0 0 1.5rem;
  border: 0;
  background: transparent;
  color: inherit;
  border-radius: 0.25rem;
}
button.abp-tree__toggle:hover {
  background: var(--abp-accent-soft, var(--bs-tertiary-bg));
}
.abp-tree__icon {
  flex: 0 0 1rem;
  color: var(--bs-secondary-color);
  font-size: 0.9375rem;
}
.abp-tree__item[data-selected] .abp-tree__icon {
  color: inherit;
}
.abp-tree__guide,
.abp-tree__branch {
  position: absolute;
  top: 0;
  height: 100%;
  border-inline-start: 1px solid var(--bs-border-color);
  pointer-events: none;
}
.abp-tree__branch::after {
  position: absolute;
  top: 50%;
  inset-inline-start: 0;
  width: 0.625rem;
  border-top: 1px solid var(--bs-border-color);
  content: '';
}
.abp-tree__branch--last {
  height: 50%;
}
.abp-tree__branch--last::after {
  top: 100%;
}
.abp-tree__label {
  flex: 1;
  min-width: 0;
  white-space: normal;
  overflow-wrap: anywhere;
}
.abp-tree__actions {
  flex: 0 0 auto;
  margin-inline-start: auto;
}
</style>

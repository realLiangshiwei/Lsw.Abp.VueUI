<template>
  <div class="d-flex gap-2 align-items-center mb-3 flex-wrap">
    <AbpButton
      size="sm"
      variant="secondary"
      :disabled="disabled"
      @click="expanded = ['engineering']"
    >
      Expand teams
    </AbpButton>
    <AbpButton size="sm" variant="secondary" :disabled="disabled" @click="expanded = []">
      Collapse all
    </AbpButton>
    <label class="ms-2"><input v-model="disabled" type="checkbox" /> Disable tree</label>
  </div>
  <AbpTree
    v-model="selected"
    :expanded="expanded"
    :items="items"
    :disabled="disabled"
    aria-label="Team areas"
    draggable
    @move="rememberMove"
    @update:expanded="updateExpanded"
  >
    <template #icon="{ node, expanded: open }">
      <i
        :class="
          node.children?.length ? (open ? 'bi bi-folder2-open' : 'bi bi-folder2') : 'bi bi-people'
        "
      />
    </template>
    <template #actions="{ node }">
      <AbpButton
        size="sm"
        variant="link"
        :disabled="disabled"
        :aria-label="`Inspect ${node.label}`"
        @click="inspected = node.label"
        >Inspect</AbpButton
      >
    </template>
  </AbpTree>
  <output>Selected: {{ selected ?? 'none' }}; inspected: {{ inspected || 'none' }}</output>
  <p v-if="moveRequest" role="status">
    Move requested: {{ moveRequest }}. The sample hierarchy is unchanged.
  </p>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { AbpButton, AbpTree, type AbpTreeNode } from '@lsw-abpvue/theme-shared';

const items: readonly AbpTreeNode[] = [
  {
    id: 'engineering',
    label: 'Engineering',
    children: [
      { id: 'platform', label: 'Platform' },
      { id: 'product', label: 'Product' },
    ],
  },
  { id: 'documentation', label: 'Documentation' },
];
const selected = ref<string>();
const expanded = ref<string[]>(['engineering']);
const disabled = ref(false);
const inspected = ref('');
const moveRequest = ref('');
function updateExpanded(ids: string[]): void {
  if (!disabled.value) expanded.value = ids;
}
function rememberMove(sourceId: string, targetId: string): void {
  moveRequest.value = `${sourceId} → ${targetId}`;
}
</script>

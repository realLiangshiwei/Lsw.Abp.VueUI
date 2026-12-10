<template>
  <div data-demo="page-wrapper">
    <div class="d-flex gap-2 mb-3">
      <AbpButton variant="secondary" @click="showOriginal">Original page</AbpButton>
      <AbpButton @click="showWrapper">Add notice</AbpButton>
    </div>
    <AbpReplaceable :replaceable-key="key"><TableExample /></AbpReplaceable>
  </div>
</template>

<script setup lang="ts">
import { defineComponent, h } from 'vue';
import { AbpReplaceable, inject, ReplaceableComponentsService } from '@lsw-abpvue/core';
import { AbpButton } from '@lsw-abpvue/theme-shared';
import TableExample from './TableExample.vue';

const key = 'Documentation.TablePage';
const components = inject(ReplaceableComponentsService);
const TableWithNotice = defineComponent({
  setup: () => () =>
    h('section', [
      h(
        'p',
        { class: 'alert alert-info' },
        'This wrapper adds a notice and keeps the original table.',
      ),
      h(TableExample),
    ]),
});
const showOriginal = () => components.add({ key, component: TableExample });
const showWrapper = () => components.add({ key, component: TableWithNotice });
showWrapper();
</script>

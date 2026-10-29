<template>
  <component
    :is="prop.action ? 'button' : 'span'"
    :type="prop.action ? 'button' : undefined"
    class="abp-cms-cell"
    :class="{
      'abp-cms-cell-primary': ['name', 'title', 'emailAddress'].includes(prop.name),
      'abp-cms-cell-mono': ['source', 'target', 'url', 'code', 'entityId'].includes(prop.name),
      'abp-cms-cell-link': !!prop.action,
    }"
    :title="text"
    @click="activate"
  >
    <span v-if="prop.type === PropType.Boolean" class="abp-cms-badge" :class="tone">{{
      text
    }}</span>
    <template v-else>{{ text }}</template>
  </component>
</template>
<script setup lang="ts" generic="R extends object">
import {
  PropType,
  type EntityProp,
  type GetInjected,
  type PropValue,
} from '@lsw-abpvue/components';
import { getCurrentInjector, useLocalization } from '@lsw-abpvue/core';
import { computed } from 'vue';
const props = defineProps<{ record: R; prop: EntityProp<R>; value: PropValue; index: number }>();
const localization = useLocalization();
const injector = getCurrentInjector();
const active = computed(() => props.value === true || props.value === localization.t('AbpUi::Yes'));
const text = computed(() => {
  if (props.prop.type !== PropType.Boolean) return String(props.value ?? '—') || '—';
  if (props.prop.name === 'isRegex')
    return localization.t(active.value ? '::CmsKitProUi:Regex' : '::CmsKitProUi:Exact');
  if (props.prop.name === 'isHandled')
    return localization.t(active.value ? '::CmsKitProUi:Handled' : '::CmsKitProUi:Pending');
  return String(props.value ?? '—');
});
const tone = computed(() =>
  active.value
    ? 'abp-cms-badge-positive'
    : props.prop.name === 'isHandled'
      ? 'abp-cms-badge-pending'
      : 'abp-cms-badge-neutral',
);
function activate() {
  if (injector && props.prop.action)
    void props.prop.action({
      record: props.record,
      index: props.index,
      getInjected: injector.get.bind(injector) as GetInjected,
    });
}
</script>
<style scoped>
.abp-cms-cell {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  max-width: 28rem;
  min-width: 4rem;
  white-space: normal;
  overflow-wrap: anywhere;
  line-height: 1.55;
}
.abp-cms-cell-primary {
  font-weight: 600;
}
.abp-cms-cell-mono {
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 0.82rem;
}
.abp-cms-cell-link {
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--bs-primary, #5145cd);
  text-align: start;
}
.abp-cms-cell-link:hover {
  text-decoration: underline;
}
.abp-cms-badge {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 0.2rem 0.6rem;
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
}
.abp-cms-badge::before {
  content: '';
  width: 0.35rem;
  height: 0.35rem;
  border-radius: 50%;
  background: currentColor;
  margin-inline-end: 0.4rem;
}
.abp-cms-badge-positive {
  background: var(--bs-success-bg-subtle, #e7f4ed);
  color: var(--bs-success-text-emphasis, #26734d);
}
.abp-cms-badge-pending {
  background: var(--bs-warning-bg-subtle, #fff3d6);
  color: var(--bs-warning-text-emphasis, #916715);
}
.abp-cms-badge-neutral {
  background: var(--bs-tertiary-bg, #f1f4f8);
  color: var(--bs-secondary-color, #65728a);
}
</style>

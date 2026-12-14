<template>
  <div v-if="step && overview?.link" class="tutorial-progress">
    <a :href="withBase(overview.link)">{{ overview.text }}</a>
    <span
      >{{ lang.startsWith('zh') ? '第 ' + step + ' 章' : 'Part ' + step }} /
      {{ chapters.length }}</span
    >
    <div aria-hidden="true">
      <i v-for="n in chapters.length" :key="n" :class="{ complete: n <= step }" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase, type DefaultTheme } from 'vitepress';

const { lang, page, theme } = useData<DefaultTheme.Config>();
const items = computed(() => {
  const sidebar = theme.value.sidebar;
  if (!Array.isArray(sidebar)) return [];
  return sidebar.find(group => group.items?.[0]?.link?.endsWith('/tutorials/'))?.items ?? [];
});
const overview = computed(() => items.value[0]);
const chapters = computed(() => items.value.slice(1));
const step = computed(
  () =>
    chapters.value.findIndex(
      item => item.link === '/' + page.value.relativePath.replace(/\.md$/, ''),
    ) + 1,
);
</script>

<style scoped>
.tutorial-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
a {
  font-weight: 600;
  color: var(--vp-c-brand-1);
}
a:hover {
  text-decoration: underline;
}
div > div {
  display: flex;
  gap: 4px;
}
i {
  width: 13px;
  height: 3px;
  border-radius: 3px;
  background: var(--vp-c-divider);
}
i.complete {
  background: var(--vp-c-brand-2);
}
</style>

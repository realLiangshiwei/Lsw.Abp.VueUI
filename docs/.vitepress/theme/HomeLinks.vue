<template>
  <nav class="home-links" :aria-label="chinese ? '文档导航' : 'Documentation'">
    <a
      v-for="[path, en, zh] in links"
      :key="path"
      :href="withBase((chinese ? '/zh/' : '/') + path)"
    >
      {{ chinese ? zh : en }}
    </a>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';

const { lang } = useData();
const chinese = computed(() => lang.value.startsWith('zh'));
const links = [
  ['guide/what-is-this', 'Guide', '开发指南'],
  ['tutorials/', 'Tutorials', '教程'],
  ['modules/', 'Modules', '模块'],
  ['cli/', 'CLI', 'CLI'],
  ['concepts/themes', 'Themes', '主题'],
] as const;
</script>

<style scoped>
.home-links {
  display: flex;
  align-items: center;
  gap: clamp(16px, 2vw, 32px);
  margin-right: 18px;
  font-size: 14px;
  font-weight: 500;
}
.home-links a {
  padding-block: 12px;
}
.home-links a:hover {
  color: var(--vp-c-brand-1);
}
@media (max-width: 767px) {
  .home-links {
    display: grid;
    gap: 0;
    margin: 0;
  }
  .home-links a {
    border-bottom: 1px solid var(--vp-c-divider);
  }
}
</style>

<template>
  <DefaultTheme.Layout>
    <template #nav-bar-content-before><HomeLinks v-if="frontmatter.layout === 'home'" /></template>
    <template #nav-screen-content-before
      ><HomeLinks v-if="frontmatter.layout === 'home'"
    /></template>
    <template #doc-before><TutorialProgress /></template>
  </DefaultTheme.Layout>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { useData } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import HomeLinks from './HomeLinks.vue';
import TutorialProgress from './TutorialProgress.vue';

const { isDark, frontmatter } = useData();
onMounted(() => {
  // Portalled Bootstrap controls inherit the same theme as the documentation.
  watch(
    isDark,
    value => document.documentElement.setAttribute('data-bs-theme', value ? 'dark' : 'light'),
    { immediate: true },
  );
});
</script>

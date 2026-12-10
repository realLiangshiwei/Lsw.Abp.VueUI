<template>
  <DefaultTheme.Layout />
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { useData } from 'vitepress';
import DefaultTheme from 'vitepress/theme';

const { isDark } = useData();
onMounted(() => {
  // Portalled Bootstrap controls inherit the same theme as the documentation.
  watch(
    isDark,
    value => document.documentElement.setAttribute('data-bs-theme', value ? 'dark' : 'light'),
    { immediate: true },
  );
});
</script>

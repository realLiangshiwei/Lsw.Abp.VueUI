<template>
  <img
    :key="source"
    class="docs-image"
    :src="source"
    :alt="alt"
    :width="width"
    :height="height"
    :loading="loading"
    :style="{ aspectRatio: ratio ? `auto ${ratio}` : undefined }"
    decoding="async"
    @error="useLightSource"
  />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useData, withBase } from 'vitepress';
import { darkMediaSource, mediaAspectRatio } from './docs-media';

const props = withDefaults(
  defineProps<{
    src: string;
    darkSrc?: string | undefined;
    alt: string;
    width?: number | string | undefined;
    height?: number | string | undefined;
    loading?: 'lazy' | 'eager' | undefined;
  }>(),
  { darkSrc: undefined, width: 1440, height: 1000, loading: 'lazy' },
);
const { isDark } = useData();
const failed = ref<string>();
const light = computed(() => withBase(props.src));
const preferred = computed(() =>
  withBase(isDark.value ? (props.darkSrc ?? darkMediaSource(props.src)) : props.src),
);
const source = computed(() => (failed.value === preferred.value ? light.value : preferred.value));
const ratio = computed(() => mediaAspectRatio(props.width, props.height));

function useLightSource(event: Event): void {
  const image = event.currentTarget;
  if (image instanceof HTMLImageElement && image.getAttribute('src') !== light.value)
    failed.value = image.getAttribute('src') ?? undefined;
}
</script>

<style scoped>
.docs-image {
  display: block;
  max-width: 100%;
  height: auto;
  margin-inline: auto;
}
</style>

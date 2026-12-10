<template>
  <video
    :key="source"
    ref="player"
    class="docs-clip"
    :src="source"
    :poster="posterSource"
    :aria-label="label ?? alt"
    :width="width"
    :height="height"
    :controls="controls"
    :autoplay="canAutoplay"
    :loop="loop"
    :muted="muted"
    :preload="preload"
    :style="{ aspectRatio: ratio }"
    playsinline
    @error="useLightSource"
  >
    {{ alt }}
  </video>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import { useData, withBase } from 'vitepress';
import { darkMediaSource, mediaAspectRatio } from './docs-media';

const props = withDefaults(
  defineProps<{
    src: string;
    darkSrc?: string | undefined;
    poster?: string | undefined;
    darkPoster?: string | undefined;
    alt?: string | undefined;
    label?: string | undefined;
    width?: number | string | undefined;
    height?: number | string | undefined;
    controls?: boolean | undefined;
    autoplay?: boolean | undefined;
    loop?: boolean | undefined;
    muted?: boolean | undefined;
    preload?: 'none' | 'metadata' | 'auto' | undefined;
  }>(),
  {
    darkSrc: undefined,
    poster: undefined,
    darkPoster: undefined,
    alt: undefined,
    label: undefined,
    width: 1440,
    height: 1000,
    controls: true,
    autoplay: false,
    loop: false,
    muted: false,
    preload: 'none',
  },
);
const { isDark } = useData();
const player = useTemplateRef<HTMLVideoElement>('player');
const reducedMotion = ref(true);
const failed = ref<string>();
const light = computed(() => withBase(props.src));
const preferred = computed(() =>
  withBase(isDark.value ? (props.darkSrc ?? darkMediaSource(props.src)) : props.src),
);
const source = computed(() => (failed.value === preferred.value ? light.value : preferred.value));
const posterSource = computed(() => {
  if (!props.poster) return undefined;
  return withBase(
    isDark.value ? (props.darkPoster ?? darkMediaSource(props.poster)) : props.poster,
  );
});
const canAutoplay = computed(() => props.autoplay && !reducedMotion.value);
const ratio = computed(() => mediaAspectRatio(props.width, props.height));
let preference: MediaQueryList | undefined;

function updateMotionPreference(): void {
  reducedMotion.value = preference?.matches ?? true;
  if (reducedMotion.value && props.autoplay) player.value?.pause();
}
function useLightSource(event: Event): void {
  const video = event.currentTarget;
  if (video instanceof HTMLVideoElement && video.getAttribute('src') !== light.value)
    failed.value = video.getAttribute('src') ?? undefined;
}
watch(canAutoplay, async allowed => {
  if (!allowed) return;
  await nextTick();
  // Browser playback policy may still require a user gesture.
  await player.value?.play().catch(() => {});
});
onMounted(() => {
  preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  preference.addEventListener('change', updateMotionPreference);
  updateMotionPreference();
});
onBeforeUnmount(() => {
  preference?.removeEventListener('change', updateMotionPreference);
  player.value?.pause();
});
</script>

<style scoped>
.docs-clip {
  display: block;
  max-width: 100%;
  height: auto;
  margin-inline: auto;
  background: var(--vp-c-bg-soft);
}
</style>

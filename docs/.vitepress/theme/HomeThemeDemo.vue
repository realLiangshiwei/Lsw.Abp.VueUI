<template>
  <div
    ref="host"
    class="home-theme-demo"
    :class="{ 'is-playing': playing, 'is-reduced': reducedMotion }"
    :data-stage="stage"
    :data-mode="isDark ? 'dark' : 'light'"
    role="button"
    tabindex="0"
    :aria-label="reducedMotion ? `${t.next}: ${stageLabel}` : playing ? t.replay : t.preview"
    @click="activate"
    @keydown.enter.prevent="activate"
    @keydown.space.prevent="activate"
    @keydown.esc.prevent="pause"
  >
    <div class="theme-glow" aria-hidden="true" />
    <div class="theme-spotlight" :aria-hidden="stage === 'themes'">
      <div class="theme-window-bar">
        <span class="window-dots" aria-hidden="true"><i /><i /><i /></span>
        <i class="bi bi-palette2" aria-hidden="true" />
      </div>
      <div class="theme-screen">
        <img
          class="theme-image"
          :src="currentSource"
          :alt="currentLabel"
          width="1440"
          height="1000"
          draggable="false"
        />
        <img
          class="theme-image theme-image--alternate"
          :src="alternateSource"
          alt=""
          width="1440"
          height="1000"
          draggable="false"
        />
        <svg
          class="theme-diagonal"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M65 0 35 100"
            fill="none"
            stroke="#ffffff"
            stroke-width="2.5"
            vector-effect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>
    <HomeThemeAppearances :visible="stage === 'themes'" />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import { useData, withBase } from 'vitepress';
import HomeThemeAppearances from './HomeThemeAppearances.vue';

type Stage = 'single' | 'alternate' | 'split' | 'themes';
const { lang, isDark } = useData();
const chinese = computed(() => lang.value.startsWith('zh'));
const t = computed(() =>
  chinese.value
    ? {
        preview: '播放主题预览',
        replay: '重播主题预览',
        next: '预览下一步',
        single: '当前外观',
        themes: '三种主题外观',
        light: '明亮',
        dark: '深色',
        split: '明亮 / 深色',
      }
    : {
        preview: 'Play theme preview',
        replay: 'Replay theme preview',
        next: 'Preview next step',
        single: 'Current appearance',
        themes: 'Three theme appearances',
        light: 'Light',
        dark: 'Dark',
        split: 'Light / Dark',
      },
);
const host = useTemplateRef<HTMLElement>('host');
const phase = ref<Stage>('single');
const reducedMotion = ref(false);
const playing = ref(false);
const stage = computed<Stage>(() => phase.value);
const currentLabel = computed(() => (isDark.value ? t.value.dark : t.value.light));
const alternateLabel = computed(() => (isDark.value ? t.value.light : t.value.dark));
const stageLabel = computed(() =>
  stage.value === 'single'
    ? t.value.single
    : stage.value === 'alternate'
      ? alternateLabel.value
      : stage.value === 'split'
        ? t.value.split
        : t.value.themes,
);
const currentSource = computed(() =>
  withBase(`/images/modules/identity-users${isDark.value ? '-dark' : ''}.png`),
);
const alternateSource = computed(() =>
  withBase(`/images/modules/identity-users${isDark.value ? '' : '-dark'}.png`),
);
let pausedByUser = false;
let visible = false;
let pageVisible = true;
let preference: MediaQueryList | undefined;
let observer: IntersectionObserver | undefined;
const timers: ReturnType<typeof setTimeout>[] = [];

function stop(): void {
  for (const timer of timers) clearTimeout(timer);
  timers.length = 0;
  playing.value = false;
}
function play(explicit = false): void {
  if (reducedMotion.value || (!visible && !explicit) || !pageVisible || playing.value) return;
  stop();
  phase.value = 'single';
  playing.value = true;
  for (const [delay, next] of [
    [120, 'alternate'],
    [1450, 'split'],
    [3300, 'themes'],
  ] as const)
    timers.push(
      setTimeout(() => {
        phase.value = next;
      }, delay),
    );
  timers.push(setTimeout(stop, 4250));
}
function reconcile(): void {
  if (!visible || !pageVisible) stop();
  else if (!pausedByUser) play();
}
function activate(): void {
  if (reducedMotion.value) {
    stop();
    const stages: Stage[] = ['single', 'alternate', 'split', 'themes'];
    phase.value = stages[(stages.indexOf(phase.value) + 1) % stages.length] ?? 'single';
  } else {
    pausedByUser = false;
    stop();
    play(true);
  }
}
function pause(): void {
  pausedByUser = true;
  stop();
}
function updateMotion(): void {
  reducedMotion.value = preference?.matches ?? true;
  stop();
  reconcile();
}
function updateVisibility(): void {
  pageVisible = !document.hidden;
  reconcile();
}
watch(isDark, () => {
  stop();
  phase.value = 'single';
  reconcile();
});
onMounted(() => {
  preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  preference.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', updateVisibility);
  updateMotion();
  updateVisibility();
  observer = new IntersectionObserver(
    entries => {
      const wasVisible = visible;
      visible = entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.35);
      if (visible && !wasVisible) pausedByUser = false;
      reconcile();
    },
    { threshold: [0, 0.35] },
  );
  if (host.value) observer.observe(host.value);
});
onBeforeUnmount(() => {
  stop();
  observer?.disconnect();
  preference?.removeEventListener('change', updateMotion);
  document.removeEventListener('visibilitychange', updateVisibility);
});
</script>

<style scoped>
.home-theme-demo {
  position: relative;
  width: 100%;
  aspect-ratio: 8 / 5;
  min-height: 340px;
  max-height: 480px;
  overflow: hidden;
  isolation: isolate;
  border: 1px solid var(--vp-c-divider);
  border-radius: 20px;
  --preview-surface: #fff;
  --preview-border: #e8ebf3;
  --preview-muted: #aab4c9;
  background: #f1f2f9;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.home-theme-demo[data-mode='dark'] {
  --preview-surface: #202b3d;
  --preview-border: #344259;
  --preview-muted: #8292af;
  background: #141c29;
}
.home-theme-demo:focus-visible {
  outline: 3px solid var(--vp-c-brand-1);
  outline-offset: 5px;
}
.theme-glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 25% 20%, #9c8cf42b, transparent 58%),
    radial-gradient(ellipse at 80% 90%, #66baa92e, transparent 60%);
}
.theme-spotlight {
  position: absolute;
  width: 90%;
  max-width: 1100px;
  height: calc(100% - 64px);
  max-height: 420px;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border: 1px solid #aab3c34d;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 30px 65px #24254424;
  background: #fff;
  transition:
    opacity 0.45s,
    transform 0.65s;
}
.theme-window-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 30px;
  gap: 10px;
  padding: 0 12px;
  color: var(--preview-muted);
  background: var(--preview-surface);
  border-bottom: 1px solid var(--preview-border);
}
.window-dots {
  display: flex;
  gap: 4px;
}
.window-dots i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #c9cbd7;
}
.theme-window-bar > i {
  font-size: 12px;
}
.theme-screen {
  position: relative;
  height: calc(100% - 30px);
  overflow: hidden;
}
.theme-image {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  pointer-events: none;
  user-select: none;
}
.theme-image--alternate {
  opacity: 0;
  clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
  transition:
    opacity 0.4s,
    clip-path 0.65s cubic-bezier(0.22, 0.68, 0.25, 1);
}
[data-stage='alternate'] .theme-image--alternate {
  opacity: 1;
}
[data-stage='split'] .theme-image--alternate {
  opacity: 1;
  clip-path: polygon(65% 0, 100% 0, 100% 100%, 35% 100%);
}
.theme-diagonal {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  filter: drop-shadow(0 0 2px #16233b80);
  transition: opacity 0.35s;
}
[data-stage='split'] .theme-diagonal {
  opacity: 1;
}
[data-stage='themes'] .theme-spotlight {
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.86);
}
.is-reduced :is(.theme-spotlight, .theme-image--alternate, .theme-diagonal) {
  transition: none;
}
@media (max-width: 640px) {
  .home-theme-demo {
    height: 340px;
    min-height: 0;
    max-height: none;
    aspect-ratio: auto;
    border-radius: 14px;
  }
  .theme-spotlight {
    width: 94%;
    height: 250px;
    border-radius: 9px;
  }
  .theme-window-bar {
    height: 25px;
    padding-inline: 9px;
  }
  .theme-screen {
    height: calc(100% - 25px);
  }
}
@media (prefers-reduced-motion: reduce) {
  :is(.theme-spotlight, .theme-image--alternate, .theme-diagonal) {
    transition: none;
  }
}
</style>

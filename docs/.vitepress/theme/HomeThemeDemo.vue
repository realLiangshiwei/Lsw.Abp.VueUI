<template>
  <div ref="demo" class="theme-demo" role="group" :aria-label="t.label">
    <div
      class="theme-demo__frame"
      role="img"
      :aria-label="t.users + current.label"
      @pointermove="reflect"
    >
      <Transition name="wipe">
        <HomeThemeAppearances :key="current.id" :appearance="current.id" aria-hidden="true" />
      </Transition>
    </div>
    <div class="theme-demo__toolbar">
      <div class="theme-demo__controls">
        <button
          v-for="(option, n) in appearances"
          :key="option.id"
          type="button"
          :aria-pressed="index === n"
          @click="choose(n)"
        >
          {{ option.label }}
        </button>
      </div>
      <button
        class="theme-demo__playback"
        type="button"
        :title="action.label"
        :aria-label="action.label"
        @click="paused = !paused"
      >
        <i class="bi" :class="action.icon" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue';
import { useData } from 'vitepress';
import HomeThemeAppearances from './HomeThemeAppearances.vue';
import { useDemoPlayback } from './use-demo-playback';

const { lang } = useData();
const zh = computed(() => lang.value.startsWith('zh'));
const t = computed(() =>
  zh.value
    ? {
        label: '主题与布局预览',
        users: '用户管理页面 · ',
        play: '播放',
        pause: '暂停',
      }
    : {
        label: 'Preview themes and layouts',
        users: 'User management · ',
        play: 'Play',
        pause: 'Pause',
      },
);
const appearances = computed(
  () =>
    [
      { id: 'basic', label: 'Basic' },
      { id: 'modern', label: zh.value ? '现代' : 'Modern' },
      { id: 'dark', label: zh.value ? '深色' : 'Dark' },
      { id: 'semi', label: zh.value ? '半深色' : 'Semi-dark' },
      { id: 'top', label: zh.value ? '顶部导航' : 'Top nav' },
      { id: 'glass', label: 'Liquid Glass' },
    ] as const,
);
const index = ref(0);
const current = computed(() => appearances.value[index.value] ?? appearances.value[0]);
const { paused, playing } = useDemoPlayback(useTemplateRef<HTMLElement>('demo'));
const action = computed(() =>
  paused.value
    ? { label: t.value.play, icon: 'bi-play-fill' }
    : { label: t.value.pause, icon: 'bi-pause-fill' },
);

function choose(n: number) {
  paused.value = true;
  index.value = n;
}
function reflect(event: PointerEvent) {
  if (current.value.id !== 'glass' || event.pointerType === 'touch') return;
  const frame = event.currentTarget as HTMLElement;
  frame.style.setProperty('--light-x', String(event.offsetX / frame.clientWidth));
  frame.style.setProperty('--light-y', String(event.offsetY / frame.clientHeight));
}
watch(playing, (active, _, onCleanup) => {
  if (!active) return;
  const timer = setInterval(() => {
    index.value = (index.value + 1) % appearances.value.length;
  }, 1500);
  onCleanup(() => clearInterval(timer));
});
</script>

<style scoped>
.theme-demo {
  min-width: 0;
  container-type: inline-size;
}
.theme-demo__frame {
  --wipe-duration: 600ms;
  position: relative;
  overflow: hidden;
  aspect-ratio: 560/436;
  border-radius: 15px;
  background: var(--vp-c-bg-soft);
  outline: 1px solid var(--vp-c-divider);
  box-shadow: 0 14px 38px -14px #2b456330;
}
.wipe-enter-active {
  z-index: 1;
  animation: reveal var(--wipe-duration) cubic-bezier(0.36, 0.1, 0.32, 1);
}
.wipe-leave-active {
  transition: visibility var(--wipe-duration);
}
.wipe-leave-to {
  visibility: hidden;
}
@keyframes reveal {
  0% {
    clip-path: polygon(112% 0, 112% 0, 100% 100%, 100% 100%);
  }
  100% {
    clip-path: polygon(0 0, 112% 0, 100% 100%, -22% 100%);
  }
}
.theme-demo__toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
}
.theme-demo__controls {
  display: flex;
  flex: 1;
  padding: 4px;
  border-radius: 11px;
  background: var(--vp-c-bg-soft);
}
.theme-demo__controls button {
  flex: 1 0 auto;
  padding: 8px 6px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 20px;
  font-weight: 550;
  border-radius: 7px;
}
.theme-demo__controls button[aria-pressed='true'] {
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  box-shadow: 0 2px 5px #15233114;
}
.theme-demo__toolbar button:hover {
  color: var(--vp-c-brand-1);
}
.theme-demo__playback {
  display: grid;
  place-items: center;
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 16px;
}
@container (max-width:520px) {
  .theme-demo__controls {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }
  .theme-demo__controls button {
    font-size: 12px;
    padding: 9px 2px;
    white-space: nowrap;
  }
}
@media (prefers-reduced-motion: reduce) {
  .wipe-enter-active {
    animation: none;
  }
  .wipe-leave-active {
    transition: none;
  }
}
</style>

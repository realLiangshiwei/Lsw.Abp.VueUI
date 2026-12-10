<template>
  <div class="home-terminal" role="group" :aria-label="t.label">
    <div class="home-terminal__bar">
      <span class="home-terminal__lights" aria-hidden="true"><i /><i /><i /></span>
      <button
        class="home-terminal__play"
        type="button"
        :aria-label="paused ? t.play : t.pause"
        @click="togglePlayback"
      >
        <i :class="paused ? 'bi bi-play-fill' : 'bi bi-pause-fill'" aria-hidden="true" />
      </button>
    </div>
    <div ref="viewport" class="home-terminal__body" aria-hidden="true">
      <span class="home-terminal__prompt">❯</span>
      <code
        >{{ typed }}<span class="home-terminal__cursor" :class="{ 'is-paused': !running }"
      /></code>
    </div>
    <div class="home-terminal__footer" aria-hidden="true">
      <span>{{ command.label }}</span>
      <div class="home-terminal__steps">
        <span
          v-for="(_, index) in commands"
          :key="index"
          :class="{ 'is-current': index === commandIndex }"
        />
      </div>
    </div>
    <ul class="home-terminal__accessible">
      <li v-for="item in commands" :key="item.value">{{ item.value }}</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';

const { lang } = useData();
const chinese = computed(() => lang.value.startsWith('zh'));
const commands = computed(
  () =>
    [
      {
        value: 'abpv new Acme.App',
        label: chinese.value ? '创建项目' : 'Create a project',
      },
      {
        value: 'abpv switch-ui --mode keep',
        label: chinese.value ? '接入已有项目' : 'Add Vue to a solution',
      },
      {
        value: 'abpv proxy add --module app',
        label: chinese.value ? '生成 API 代理' : 'Generate API clients',
      },
      { value: 'abpv generate Book', label: chinese.value ? '生成业务页面' : 'Generate a page' },
      {
        value: 'abpv create-lib Blogging',
        label: chinese.value ? '创建模块包' : 'Create a module',
      },
      {
        value: 'abpv proxy refresh',
        label: chinese.value ? '刷新 API 代理' : 'Refresh API clients',
      },
      { value: 'abpv doctor', label: chinese.value ? '诊断项目' : 'Check a project' },
      {
        value: 'abpv update --dry-run',
        label: chinese.value ? '预览版本更新' : 'Preview an update',
      },
    ] as const,
);
const t = computed(() =>
  chinese.value
    ? { label: 'CLI 命令演示', play: '播放命令动画', pause: '暂停命令动画' }
    : {
        label: 'CLI command demo',
        play: 'Play command animation',
        pause: 'Pause command animation',
      },
);
const commandIndex = ref(0);
const command = computed(() => commands.value[commandIndex.value] ?? commands.value[0]);
const typed = ref<string>(command.value.value);
const viewport = ref<HTMLElement>();
const paused = ref(false);
const visible = ref(false);
const pageVisible = ref(true);
const reducedMotion = ref(false);
const running = computed(
  () => visible.value && pageVisible.value && !paused.value && !reducedMotion.value,
);
let timer: ReturnType<typeof setTimeout> | undefined;
let observer: IntersectionObserver | undefined;
let media: MediaQueryList | undefined;
let phase: 'typing' | 'holding' | 'deleting' | 'waiting' = 'typing';

function clearTimer(): void {
  clearTimeout(timer);
  timer = undefined;
}

function tick(): void {
  if (!running.value) return;
  let delay = 28;
  if (phase === 'typing') {
    typed.value = command.value.value.slice(0, typed.value.length + 1);
    if (typed.value === command.value.value) {
      phase = 'holding';
      delay = 650;
    }
  } else if (phase === 'holding') {
    phase = 'deleting';
    delay = 14;
  } else if (phase === 'deleting') {
    typed.value = typed.value.slice(0, -1);
    delay = 14;
    if (!typed.value) {
      phase = 'waiting';
      delay = 140;
    }
  } else {
    commandIndex.value = (commandIndex.value + 1) % commands.value.length;
    phase = 'typing';
  }
  timer = setTimeout(tick, delay);
}

watch(running, active => {
  clearTimer();
  if (active) timer = setTimeout(tick, 160);
});

function updateMotion(): void {
  reducedMotion.value = media?.matches ?? false;
  if (reducedMotion.value) {
    paused.value = true;
    typed.value = command.value.value;
    phase = 'holding';
  }
}

function updateVisibility(): void {
  pageVisible.value = document.visibilityState !== 'hidden';
}

function togglePlayback(): void {
  if (reducedMotion.value) reducedMotion.value = false;
  paused.value = !paused.value;
}

onMounted(() => {
  media = window.matchMedia('(prefers-reduced-motion: reduce)');
  updateMotion();
  media.addEventListener('change', updateMotion);
  updateVisibility();
  document.addEventListener('visibilitychange', updateVisibility);
  if (!reducedMotion.value) typed.value = '';
  observer = new IntersectionObserver(
    entries => {
      visible.value = entries.some(entry => entry.isIntersecting);
    },
    { threshold: 0.2 },
  );
  if (viewport.value) observer.observe(viewport.value);
});

onBeforeUnmount(() => {
  clearTimer();
  observer?.disconnect();
  media?.removeEventListener('change', updateMotion);
  document.removeEventListener('visibilitychange', updateVisibility);
});
</script>

<style scoped>
.home-terminal {
  overflow: hidden;
  width: 100%;
  max-width: 900px;
  margin-inline: auto;
  border: 1px solid #30343d;
  border-radius: 18px;
  background: #101114;
  color: #eff2f7;
  box-shadow: 0 24px 64px -32px #10111480;
}
.home-terminal__bar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 48px;
  padding: 0 20px;
  border-bottom: 1px solid #ffffff12;
  background: #191b20;
}
.home-terminal__lights {
  display: flex;
  gap: 7px;
}
.home-terminal__lights i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #ff6159;
}
.home-terminal__lights i:nth-child(2) {
  background: #ffbd2e;
}
.home-terminal__lights i:nth-child(3) {
  background: #28c840;
}
.home-terminal__play {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #b6bac4;
  cursor: pointer;
}
.home-terminal__play:hover {
  background: #ffffff12;
  color: #fff;
}
.home-terminal__play:focus-visible {
  outline: 2px solid #80e2b2;
  outline-offset: 2px;
}
.home-terminal__body {
  display: flex;
  align-items: baseline;
  gap: 14px;
  min-height: 115px;
  padding: 40px 36px 28px;
}
.home-terminal__prompt {
  flex-shrink: 0;
  color: #80e2b2;
  font: 22px var(--vp-font-family-mono);
}
.home-terminal__body code {
  padding: 0;
  background: transparent;
  color: #eff2f7;
  font: 19px/1.6 var(--vp-font-family-mono);
  overflow-wrap: anywhere;
}
.home-terminal__cursor {
  display: inline-block;
  width: 2px;
  height: 1.15em;
  margin-left: 3px;
  background: #80e2b2;
  vertical-align: -0.2em;
  animation: terminal-cursor 1s step-end infinite;
}
.home-terminal__cursor.is-paused {
  animation: none;
}
.home-terminal__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 24px 18px;
  color: #a2a9b7;
  font-size: 11px;
}
.home-terminal__steps {
  display: flex;
  gap: 5px;
}
.home-terminal__steps span {
  width: 12px;
  height: 3px;
  border-radius: 3px;
  background: #ffffff20;
}
.home-terminal__steps .is-current {
  background: #80e2b2;
}
.home-terminal__accessible {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@keyframes terminal-cursor {
  50% {
    opacity: 0;
  }
}
@media (max-width: 639px) {
  .home-terminal {
    border-radius: 12px;
  }
  .home-terminal__bar {
    min-height: 40px;
    padding-inline: 14px;
  }
  .home-terminal__body {
    gap: 8px;
    min-height: 112px;
    padding: 30px 16px 24px;
  }
  .home-terminal__prompt {
    font-size: 15px;
  }
  .home-terminal__body code {
    font-size: 13px;
  }
  .home-terminal__footer {
    gap: 8px;
    padding: 0 14px 14px;
    font-size: 10px;
  }
  .home-terminal__steps span {
    width: 6px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .home-terminal__cursor {
    animation: none;
  }
}
</style>

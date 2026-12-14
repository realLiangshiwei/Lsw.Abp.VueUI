import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

export function useDemoPlayback(host: Readonly<Ref<HTMLElement | null>>) {
  const paused = ref(false);
  const visible = ref(false);
  const active = ref(true);
  const playing = computed(() => visible.value && active.value && !paused.value);
  let observer: IntersectionObserver | undefined;
  let preference: MediaQueryList | undefined;

  function onMotionChange() {
    if (preference?.matches) paused.value = true;
  }
  function onVisibilityChange() {
    active.value = !document.hidden;
  }

  onMounted(() => {
    preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    onMotionChange();
    onVisibilityChange();
    preference.addEventListener('change', onMotionChange);
    document.addEventListener('visibilitychange', onVisibilityChange);
    observer = new IntersectionObserver(
      entries => {
        visible.value = entries.some(entry => entry.intersectionRatio >= 0.2);
      },
      { threshold: 0.2 },
    );
    if (host.value) observer.observe(host.value);
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
    preference?.removeEventListener('change', onMotionChange);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  });

  return { paused, playing };
}

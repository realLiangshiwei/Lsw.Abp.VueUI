<template>
  <figure class="home-app-preview">
    <div class="home-app-preview__glow" aria-hidden="true" />
    <div class="home-app-preview__application">
      <DocsImage
        src="/images/modules/identity-users.png"
        :alt="
          chinese
            ? '开源 Identity 用户管理页面与前景的权限管理对话框'
            : 'The open-source Identity users page and a permission management dialog in the foreground'
        "
        :width="1440"
        :height="1000"
        loading="eager"
      />
    </div>
    <div class="home-app-preview__detail" aria-hidden="true">
      <DocsImage
        src="/images/modules/permissions.png"
        alt=""
        :width="1440"
        :height="1000"
        loading="eager"
      />
    </div>
    <div class="home-app-preview__ground" aria-hidden="true" />
  </figure>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';
import DocsImage from './DocsImage.vue';

const { lang } = useData();
const chinese = computed(() => lang.value.startsWith('zh'));
</script>

<style scoped>
.home-app-preview {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 1180px;
  height: clamp(360px, 47vw, 580px);
  margin: 0 auto;
}
.home-app-preview__glow {
  position: absolute;
  z-index: -2;
  inset: -8% -4% -5%;
  background:
    radial-gradient(ellipse at 70% 30%, #8b72f530, transparent 57%),
    radial-gradient(ellipse at 30% 80%, #69c9b42e, transparent 54%);
  filter: blur(24px);
  pointer-events: none;
}
.home-app-preview__application {
  position: absolute;
  z-index: 1;
  top: 5%;
  left: 2%;
  width: 87%;
  height: 82%;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--vp-c-divider) 70%, white);
  border-radius: 17px;
  background: var(--vp-c-bg);
  box-shadow:
    0 3px 7px #1923450a,
    0 30px 70px -25px #31355c42;
  transform: perspective(1600px) rotateX(4deg) rotateY(9deg) rotateZ(-2deg);
  transform-origin: 35% 50%;
}
.home-app-preview__application :deep(.docs-image) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: left top;
}
.home-app-preview__detail {
  position: absolute;
  z-index: 2;
  right: 1%;
  bottom: 4%;
  width: 49%;
  aspect-ratio: 800 / 702;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--vp-c-divider) 65%, white);
  border-radius: 17px;
  background: var(--vp-c-bg);
  box-shadow:
    0 2px 4px #1923450a,
    0 26px 45px -17px #27325f4d,
    0 55px 90px -35px #4b3b8959;
  transform: perspective(1400px) rotateX(3deg) rotateY(-6deg) rotateZ(2deg);
  transform-origin: 70% 60%;
}
.home-app-preview__detail :deep(.docs-image) {
  position: absolute;
  top: -21.2251%;
  left: -40%;
  display: block;
  width: 180%;
  max-width: none;
  height: 142.4501%;
}
.home-app-preview__ground {
  position: absolute;
  z-index: -1;
  right: 1%;
  bottom: 1%;
  left: 7%;
  height: 11%;
  border-radius: 50%;
  background: #2724441f;
  filter: blur(30px);
  pointer-events: none;
}
@media (max-width: 960px) {
  .home-app-preview__application {
    top: 5%;
    left: 0;
    width: 91%;
    border-radius: 13px;
  }
  .home-app-preview__detail {
    right: 0;
    bottom: 5%;
    width: 50%;
    border-radius: 13px;
  }
}
@media (max-width: 640px) {
  .home-app-preview {
    height: 340px;
  }
  .home-app-preview__glow {
    inset: -2% -2% 0;
    filter: blur(17px);
  }
  .home-app-preview__application {
    top: 4%;
    left: 0;
    width: 96%;
    height: 67%;
    border-radius: 10px;
    transform: perspective(1000px) rotateY(7deg) rotateZ(-3deg);
  }
  .home-app-preview__detail {
    right: 0;
    bottom: 6%;
    width: 82%;
    border-radius: 9px;
    transform: perspective(900px) rotateY(-5deg) rotateZ(3deg);
    box-shadow:
      0 2px 4px #1923450a,
      0 20px 40px -14px #31355c4d;
  }
  .home-app-preview__ground {
    bottom: 0;
    left: 2%;
    filter: blur(23px);
  }
}
</style>

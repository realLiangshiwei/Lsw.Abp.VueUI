<template>
  <div class="home-showcase" :data-scene="scene" :data-mode="isDark ? 'dark' : 'light'">
    <section
      v-for="group in groups"
      :key="group.pro ? 'pro' : 'open-source'"
      class="module-group"
      :class="{ 'module-group--pro': group.pro }"
    >
      <header class="module-group__header">
        <span class="module-group__icon" aria-hidden="true"><i :class="group.icon" /></span>
        <div>
          <h3>{{ group.title }}</h3>
          <p>{{ group.description }}</p>
        </div>
        <span class="module-group__detail" aria-hidden="true"><i /><i /><i /></span>
      </header>
      <ul class="module-grid">
        <li v-for="item in group.items" :key="item.id">
          <a :href="withBase(`${chinese ? '/zh/' : '/'}modules/${item.id}`)">
            <i :class="item.icon" aria-hidden="true" />
            <span>{{ chinese ? item.zh : item.en }}</span>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';

defineProps<{ scene: 'modules' }>();
const { lang, isDark } = useData();
const chinese = computed(() => lang.value.startsWith('zh'));
const modules = [
  { id: 'account', en: 'Account', zh: '账户', icon: 'bi bi-person-circle', pro: false },
  { id: 'identity', en: 'Identity', zh: '身份管理', icon: 'bi bi-people', pro: false },
  { id: 'tenant-management', en: 'Tenants', zh: '租户管理', icon: 'bi bi-buildings', pro: false },
  {
    id: 'permission-management',
    en: 'Permissions',
    zh: '权限管理',
    icon: 'bi bi-shield-check',
    pro: false,
  },
  { id: 'feature-management', en: 'Features', zh: '功能管理', icon: 'bi bi-toggles', pro: false },
  { id: 'setting-management', en: 'Settings', zh: '设置管理', icon: 'bi bi-sliders', pro: false },
  { id: 'account-pro', en: 'Account Pro', zh: '账户 Pro', icon: 'bi bi-person-badge', pro: true },
  {
    id: 'identity-pro',
    en: 'Identity Pro',
    zh: '身份管理 Pro',
    icon: 'bi bi-people-fill',
    pro: true,
  },
  { id: 'saas', en: 'SaaS', zh: 'SaaS', icon: 'bi bi-building-gear', pro: true },
  {
    id: 'audit-logging',
    en: 'Audit Logging',
    zh: '审计日志',
    icon: 'bi bi-clock-history',
    pro: true,
  },
  {
    id: 'language-management',
    en: 'Languages',
    zh: '语言管理',
    icon: 'bi bi-translate',
    pro: true,
  },
  {
    id: 'text-template-management',
    en: 'Text Templates',
    zh: '文本模板',
    icon: 'bi bi-file-earmark-text',
    pro: true,
  },
  {
    id: 'openiddict-pro',
    en: 'OpenIddict Pro',
    zh: 'OpenIddict Pro',
    icon: 'bi bi-key',
    pro: true,
  },
  { id: 'gdpr', en: 'GDPR', zh: '个人数据 GDPR', icon: 'bi bi-person-lock', pro: true },
  { id: 'chat', en: 'Chat', zh: '聊天', icon: 'bi bi-chat-dots', pro: true },
  { id: 'file-management', en: 'Files', zh: '文件管理', icon: 'bi bi-folder2-open', pro: true },
  { id: 'cms-kit-pro', en: 'CMS Kit Pro', zh: 'CMS Kit Pro', icon: 'bi bi-grid-1x2', pro: true },
];
const groups = computed(() => [
  {
    pro: false,
    title: chinese.value ? '开源' : 'Open source',
    description: chinese.value
      ? '账户、权限与租户管理。'
      : 'Accounts, permissions and tenant management.',
    icon: 'bi bi-boxes',
    items: modules.filter(item => !item.pro),
  },
  {
    pro: true,
    title: 'Pro',
    description: chinese.value
      ? 'SaaS、审计日志、文件与内容管理。'
      : 'SaaS, audit logs, files and content management.',
    icon: 'bi bi-stars',
    items: modules.filter(item => item.pro),
  },
]);
</script>

<style scoped>
.home-showcase {
  display: grid;
  grid-template-columns: 0.9fr 1.4fr;
  gap: 24px;
}
.module-group {
  --group-accent: #228267;
  --group-soft: #e1f3e9;
  --group-border: #d1e8dc;
  --group-back: #f6fbf8;
  --group-bottom: #eaf6ef;
  --group-sheen: #ffffffb3;
  --tile-bg: #ffffffd9;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 28px;
  border: 1px solid var(--group-border);
  border-radius: 20px;
  background:
    radial-gradient(ellipse at 95% 0, var(--group-sheen), transparent 65%),
    linear-gradient(145deg, var(--group-back), var(--group-bottom));
  box-shadow:
    0 5px 15px #182c2404,
    0 19px 50px #183b2c07;
}
.module-group--pro {
  --group-accent: #7760cc;
  --group-soft: #eae3fa;
  --group-border: #dfd6f3;
  --group-back: #faf8ff;
  --group-bottom: #eeebfa;
  box-shadow:
    0 5px 15px #30204c04,
    0 19px 50px #46346e08;
}
.home-showcase[data-mode='dark'] .module-group {
  --group-accent: #7bc6a5;
  --group-soft: #234a3d;
  --group-border: #2a4b40;
  --group-back: #192e29;
  --group-bottom: #142921;
  --group-sheen: #ffffff05;
  --tile-bg: #1c3029c9;
  box-shadow: 0 20px 50px #00000015;
}
.home-showcase[data-mode='dark'] .module-group--pro {
  --group-accent: #bba6ef;
  --group-soft: #403457;
  --group-border: #493b61;
  --group-back: #30273d;
  --group-bottom: #251f32;
  --tile-bg: #332b42cc;
}
.module-group__header {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  min-height: 75px;
  padding-bottom: 24px;
}
.module-group__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 45px;
  height: 45px;
  color: var(--group-accent);
  border: 1px solid color-mix(in srgb, var(--group-accent) 16%, transparent);
  border-radius: 13px;
  background: linear-gradient(145deg, var(--group-sheen), var(--group-soft));
  box-shadow: 0 3px 7px #172b2205;
  font-size: 24px;
}
.module-group h3 {
  margin: 0 0 7px;
  color: var(--vp-c-text-1);
  font-size: 22px;
  font-weight: 680;
  letter-spacing: -0.55px;
  line-height: 1.15;
}
.module-group__header p {
  max-width: 255px;
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 12px;
  line-height: 1.6;
}
.module-group__detail {
  display: flex;
  gap: 3px;
  margin: 5px 0 0 auto;
  opacity: 0.5;
}
.module-group__detail i {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--group-accent);
}
.module-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  flex: 1;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.module-group--pro .module-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.module-grid li {
  margin: 0;
  min-width: 0;
}
.module-grid a {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  min-height: 110px;
  height: 100%;
  gap: 12px;
  padding: 18px;
  border: 1px solid color-mix(in srgb, var(--group-accent) 14%, transparent);
  border-radius: 12px;
  color: var(--vp-c-text-1);
  text-decoration: none;
  background: var(--tile-bg);
  box-shadow: 0 2px 3px #162c2102;
  transition:
    background 0.18s,
    border-color 0.18s,
    box-shadow 0.18s,
    transform 0.18s;
}
.module-group--pro .module-grid a {
  min-height: 82px;
  gap: 8px;
  padding: 13px 14px;
}
.module-grid a:hover {
  background: var(--vp-c-bg);
  border-color: color-mix(in srgb, var(--group-accent) 45%, transparent);
  box-shadow: 0 7px 15px #1f223b0b;
  transform: translateY(-2px);
}
.module-grid a:focus-visible {
  outline: 3px solid var(--group-accent);
  outline-offset: 3px;
}
.module-grid i {
  color: var(--group-accent);
  font-size: 27px;
  line-height: 1;
}
.module-group--pro .module-grid i {
  font-size: 24px;
}
.module-grid span {
  font-size: 14px;
  font-weight: 560;
  line-height: 1.4;
}
@media (max-width: 1050px) {
  .home-showcase {
    grid-template-columns: 1fr;
    gap: 22px;
  }
  .module-group__header {
    min-height: 0;
  }
  .module-group__header p {
    max-width: none;
  }
  .module-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .module-group--pro .module-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .module-grid a,
  .module-group--pro .module-grid a {
    min-height: 100px;
    padding: 17px;
    gap: 10px;
  }
}
@media (max-width: 640px) {
  .home-showcase {
    gap: 20px;
  }
  .module-group {
    padding: 21px;
    border-radius: 16px;
  }
  .module-group__header {
    gap: 12px;
    padding-bottom: 21px;
  }
  .module-group__icon {
    width: 41px;
    height: 41px;
    font-size: 22px;
    border-radius: 11px;
  }
  .module-group h3 {
    font-size: 21px;
    margin-bottom: 6px;
  }
  .module-group__header p {
    font-size: 12px;
  }
  .module-grid,
  .module-group--pro .module-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }
  .module-grid a,
  .module-group--pro .module-grid a {
    min-height: 102px;
    gap: 12px;
    padding: 15px 13px;
    border-radius: 10px;
  }
  .module-grid i,
  .module-group--pro .module-grid i {
    font-size: 25px;
  }
  .module-grid span {
    font-size: 14px;
  }
  .module-group__detail {
    display: none;
  }
}
@media (max-width: 360px) {
  .module-group {
    padding: 17px;
  }
  .module-group__header {
    gap: 10px;
  }
  .module-group__header p {
    font-size: 12px;
  }
  .module-grid a,
  .module-group--pro .module-grid a {
    padding: 14px 10px;
  }
  .module-grid span {
    font-size: 13px;
    overflow-wrap: anywhere;
  }
}
@media (prefers-reduced-motion: reduce) {
  .module-grid a {
    transition: none;
  }
  .module-grid a:hover {
    transform: none;
  }
}
</style>

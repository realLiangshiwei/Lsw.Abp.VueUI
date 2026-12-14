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
        <span class="module-group__count">{{ group.items.length }}</span>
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
  grid-template-columns: 2fr 3fr;
  gap: 24px;
}
.module-group {
  --accent: var(--vp-c-brand-1);
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: linear-gradient(
    145deg,
    color-mix(in srgb, var(--accent) 6%, var(--vp-c-bg)),
    var(--vp-c-bg) 90%
  );
  border: 1px solid color-mix(in srgb, var(--accent) 16%, var(--vp-c-bg));
  border-radius: 18px;
  padding: 24px;
}
.module-group--pro {
  --accent: #506ada;
}
.home-showcase[data-mode='dark'] .module-group--pro {
  --accent: #96afff;
}
.module-group__header {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 22px;
}
.module-group__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  background: color-mix(in srgb, var(--accent) 10%, transparent);
  color: var(--accent);
  font-size: 22px;
  border-radius: 12px;
}
.module-group__count {
  margin-left: auto;
  font-size: 14px;
  color: var(--accent);
  font-weight: 600;
}
.module-group h3 {
  margin: 0 0 4px;
  color: var(--vp-c-text-1);
  font-size: 21px;
  font-weight: 650;
  letter-spacing: -0.025em;
}
.module-group__header p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.55;
}
.module-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  flex: 1;
  gap: 10px;
  list-style: none;
  margin: 0;
  padding: 0;
}
.module-group--pro .module-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.module-grid a {
  height: 100%;
  display: flex;
  align-items: center;
  min-height: 64px;
  padding: 12px;
  gap: 10px;
  font-size: 14px;
  font-weight: 520;
  line-height: 1.4;
  border-radius: 10px;
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  transition:
    color 0.18s,
    border-color 0.18s,
    box-shadow 0.18s;
  overflow-wrap: anywhere;
}
.module-grid a:hover {
  color: var(--accent);
  border-color: color-mix(in srgb, var(--accent) 65%, transparent);
  box-shadow: 0 5px 12px #1f223b0a;
}
.module-grid i {
  color: var(--accent);
  font-size: 21px;
  line-height: 1;
}
@media (max-width: 1100px) {
  .home-showcase {
    gap: 16px;
  }
  .module-group {
    padding: 18px;
  }
  .module-grid a {
    align-items: flex-start;
    flex-direction: column;
    justify-content: center;
  }
}
@media (max-width: 840px) {
  .home-showcase {
    grid-template-columns: 1fr;
  }
  .module-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .module-grid a {
    padding: 13px;
    gap: 11px;
  }
}
@media (max-width: 580px) {
  .module-group {
    padding: 16px;
  }
  .module-group__header {
    gap: 10px;
    margin-bottom: 16px;
  }
  .module-grid,
  .module-group--pro .module-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .module-grid a {
    padding: 12px;
    font-size: 13px;
  }
  .module-group__header p {
    font-size: 12px;
  }
}
</style>

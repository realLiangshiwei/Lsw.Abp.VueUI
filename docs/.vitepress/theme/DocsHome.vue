<template>
  <main class="docs-home">
    <header class="docs-home__hero">
      <div>
        <h1>
          <span class="docs-home__product">Vue UI</span>{{ ' ' }}
          <span class="docs-home__strapline">for ABP Framework</span>
        </h1>
        <p class="docs-home__lead">
          <span>{{ t.heroDescription }}</span>{{ ' ' }}<span>{{ t.heroTools }}</span>
        </p>
        <nav class="docs-home__actions" :aria-label="t.docsLinks">
          <a class="docs-home__button" :href="link('guide/what-is-this')">
            {{ t.start }} <i class="bi bi-arrow-right" aria-hidden="true" />
          </a>
          <a class="docs-home__button docs-home__button--quiet" :href="link('tutorials/')">
            <i class="bi bi-book" aria-hidden="true" /> {{ t.bookStore }}
          </a>
        </nav>
      </div>
      <HomeAppPreview />
    </header>

    <section class="docs-home__section" aria-labelledby="docs-home-modules">
      <div class="docs-home__section-heading">
        <div>
          <h2 id="docs-home-modules">{{ t.modules }}</h2>
          <p class="docs-home__section-description">{{ t.modulesDescription }}</p>
        </div>
        <a class="docs-home__text-link" :href="link('modules/')">{{ t.modulesLink }} →</a>
      </div>
      <div class="docs-home__section-card">
        <HomeShowcase scene="modules" />
      </div>
    </section>

    <section
      class="docs-home__section docs-home__feature docs-home__feature--cli"
      aria-labelledby="docs-home-cli"
    >
      <div class="docs-home__feature-copy">
        <h2 id="docs-home-cli">{{ t.cliTitle }}</h2>
        <p class="docs-home__section-description">{{ t.cliDescription }}</p>
        <ul class="docs-home__capabilities">
          <li v-for="item in t.cliFeatures" :key="item.title">
            <i :class="item.icon" aria-hidden="true" />
            <div>
              <strong>{{ item.title }}</strong><span>{{ item.text }}</span>
            </div>
          </li>
        </ul>
        <a class="docs-home__text-link" :href="link('cli/')">{{ t.cliLink }} →</a>
      </div>
      <div class="docs-home__feature-media">
        <div class="docs-home__cli-install vp-doc">
          <slot name="quick-start-code" />
        </div>
        <div class="docs-home__cli-demo">
          <HomeCliDemo />
        </div>
      </div>
    </section>

    <section
      class="docs-home__section docs-home__feature docs-home__feature--themes"
      aria-labelledby="docs-home-themes"
    >
      <div class="docs-home__feature-copy">
        <h2 id="docs-home-themes">{{ t.themes }}</h2>
        <p class="docs-home__section-description">{{ t.themesDescription }}</p>
        <ul class="docs-home__theme-points">
          <li v-for="item in t.themeFeatures" :key="item">
            <i class="bi bi-check2" aria-hidden="true" />{{ item }}
          </li>
        </ul>
        <a class="docs-home__text-link" :href="link('concepts/themes')">{{ t.themesLink }} →</a>
      </div>
      <div class="docs-home__feature-media">
        <HomeThemeDemo />
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';
import HomeAppPreview from './HomeAppPreview.vue';
import HomeCliDemo from './HomeCliDemo.vue';
import HomeShowcase from './HomeShowcase.vue';
import HomeThemeDemo from './HomeThemeDemo.vue';

const { lang } = useData();
const chinese = computed(() => lang.value.startsWith('zh'));
const link = (path: string) => withBase(`${chinese.value ? '/zh/' : '/'}${path}`);
const content = {
  zh: {
    heroDescription: '为 ABP 应用提供身份认证、模块界面、',
    heroTools: 'Bootstrap 主题与 CLI 开发工具。',
    docsLinks: '文档入口',
    start: '快速开始',
    bookStore: 'BookStore 教程',
    modules: '熟悉的 ABP 模块，完整的 Vue 界面',
    modulesDescription:
      '账户、身份、权限与租户管理，以及 SaaS、审计日志、CMS 等 Pro 模块。可以扩展表格列、表单字段和操作，也可以替换整个页面。',
    modulesLink: '模块文档',
    cliTitle: '为 Vue 开发准备的 CLI',
    cliDescription:
      '创建新应用，或为已有 ABP 项目接入 Vue。把生成、诊断与更新交给 CLI，让日常开发少一些重复步骤。',
    cliFeatures: [
      { icon: 'bi bi-braces', title: '类型化 API 代理', text: '生成服务与 DTO，随接口变化刷新。' },
      {
        icon: 'bi bi-window-stack',
        title: '原生 Vue 页面',
        text: '生成可编辑的列表、表单与 CRUD 操作。',
      },
      { icon: 'bi bi-box-seam', title: '应用与模块', text: '创建项目和模块包，诊断并更新依赖。' },
    ],
    cliLink: 'CLI 手册',
    themes: '同一套模块，不同的主题',
    themesDescription:
      '由应用选择主题。你可以从 Basic Theme 开始，调整品牌、布局和控件，保留现有的模块功能。',
    themeFeatures: ['明暗外观与品牌配色', '侧边栏和顶部导航布局', '可替换的共享控件'],
    themesLink: '主题文档',
  },
  en: {
    heroDescription: 'Authentication, module UIs, a Bootstrap theme',
    heroTools: 'and a CLI for your ABP application.',
    docsLinks: 'Documentation links',
    start: 'Get started',
    bookStore: 'BookStore tutorial',
    modules: 'The ABP modules you know. Built for Vue.',
    modulesDescription:
      'Accounts, identity, permissions and tenants, with Pro UIs for SaaS, auditing and CMS. Extend columns, fields and actions, or replace a page with your own.',
    modulesLink: 'Module guides',
    cliTitle: 'A CLI built for Vue development',
    cliDescription:
      'Start a new application or add Vue to an existing ABP project. Generate code, diagnose your setup and keep dependencies up to date.',
    cliFeatures: [
      {
        icon: 'bi bi-braces',
        title: 'Typed API clients',
        text: 'Generate services and DTOs. Refresh when APIs change.',
      },
      {
        icon: 'bi bi-window-stack',
        title: 'Native Vue pages',
        text: 'Generate editable lists, forms and CRUD operations.',
      },
      {
        icon: 'bi bi-box-seam',
        title: 'Applications and modules',
        text: 'Scaffold projects and packages. Diagnose and update.',
      },
    ],
    cliLink: 'CLI handbook',
    themes: 'Same modules. Different themes.',
    themesDescription:
      'Your application chooses the theme. Start with Basic Theme and customize branding, layouts and controls while keeping your module code intact.',
    themeFeatures: [
      'Light, dark and brand colors',
      'Sidebar and top navigation layouts',
      'Replaceable shared controls',
    ],
    themesLink: 'Theme guide',
  },
} as const;
const t = computed(() => content[chinese.value ? 'zh' : 'en']);
</script>

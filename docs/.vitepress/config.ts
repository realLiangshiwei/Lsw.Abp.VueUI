import { defineConfig, type DefaultTheme } from 'vitepress';
import { createFrameworkSidebar } from './sidebar';
import { searchOptions } from './search';
import { fileURLToPath } from 'node:url';
import { workspaceAliases } from '../../scripts/workspace-aliases';
import { workspaceTypeScript } from './workspace';
import { labelTables } from './tables';

const repository = 'https://github.com/realLiangshiwei/Lsw.Abp.VueUI';
type Locale = 'en' | 'zh';
function theme(locale: Locale): DefaultTheme.Config {
  const chinese = locale === 'zh';
  return {
    sidebar: createFrameworkSidebar(locale),
    outline: { level: [2, 3], label: chinese ? '本页目录' : 'On this page' },
    docFooter: {
      prev: chinese ? '上一篇' : 'Previous page',
      next: chinese ? '下一篇' : 'Next page',
    },
    lastUpdated: { text: chinese ? '最后更新' : 'Last updated' },
    sidebarMenuLabel: chinese ? '目录' : 'Menu',
    returnToTopLabel: chinese ? '返回顶部' : 'Return to top',
    darkModeSwitchLabel: chinese ? '外观' : 'Appearance',
    editLink: {
      pattern: repository + '/edit/main/docs/:path',
      text: chinese ? '在 GitHub 编辑此页' : 'Edit this page on GitHub',
    },
  };
}
export default defineConfig({
  title: 'ABP Vue UI',
  description: 'Vue 3 UI for ABP Framework',
  appearance: true,
  markdown: { config: labelTables },
  base: '/',
  cleanUrls: true,
  vite: {
    plugins: [workspaceTypeScript],
    resolve: { alias: workspaceAliases(fileURLToPath(new URL('../../packages', import.meta.url))) },
  },
  srcExclude: ['CHANGELOG.md'],
  lastUpdated: true,
  ignoreDeadLinks: [/^https?:\/\/localhost/],
  locales: {
    root: { label: 'English', lang: 'en-US', themeConfig: theme('en') },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      description: 'ABP Framework 的 Vue 3 前端',
      themeConfig: theme('zh'),
    },
  },
  themeConfig: {
    footer: { copyright: '© 2026 LSW.' },
    socialLinks: [{ icon: 'github', link: repository, ariaLabel: 'GitHub' }],
    search: {
      provider: 'local',
      options: {
        miniSearch: { options: searchOptions },
        locales: {
          root: {
            translations: { button: { buttonText: 'Search docs', buttonAriaLabel: 'Search docs' } },
          },
          zh: {
            translations: {
              button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
              modal: {
                displayDetails: '显示详细列表',
                resetButtonTitle: '清除搜索',
                backButtonTitle: '关闭搜索',
                noResultsText: '未找到结果',
                footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
              },
            },
          },
        },
      },
    },
  },
});

import type { DefaultTheme } from 'vitepress';
import reference from './reference.json';

type Entry = [path: string, english: string, chinese: string];
interface Section {
  english: string;
  chinese: string;
  items: (Entry | Section)[];
}
const group = (english: string, chinese: string, items: (Entry | Section)[]): Section => ({
  english,
  chinese,
  items,
});
const sections: Section[] = [
  group('Get Started', '开始使用', [
    ['guide/what-is-this', 'Introduction', '项目介绍'],
    ['guide/prerequisites', 'Environment requirements', '环境要求'],
    ['guide/new-solution', 'Create a solution', '创建解决方案'],
    ['guide/existing-solution', 'Use an existing solution', '接入已有解决方案'],
    ['guide/angular-migration', 'Migrate from Angular', '从 Angular 迁移'],
  ]),
  group('Tutorials', '教程', [
    ['tutorials/', 'BookStore tutorial', 'BookStore 教程'],
    ['tutorials/book-store/setup', '1. Create and run the project', '1. 创建与运行项目'],
    ['tutorials/book-store/api', '2. Generate API proxies', '2. 生成 API 代理'],
    ['tutorials/book-store/book-list', '3. Display the book list', '3. 显示书籍列表'],
    ['tutorials/book-store/book-editor', '4. Create and edit books', '4. 创建与编辑书籍'],
    [
      'tutorials/book-store/permissions',
      '5. Delete books and apply permissions',
      '5. 删除书籍与权限控制',
    ],
    ['tutorials/book-store/localization', '6. Localize the application', '6. 应用本地化'],
  ]),
  group('Tools', '工具', [['cli/', 'CLI', 'CLI']]),
  group('Framework', '框架', [
    ['framework/', 'Overview', '概览'],
    group('Fundamentals', '基础功能', [
      ['development/structure', 'Project structure', '项目结构'],
      ['development/startup', 'Application startup', '应用启动'],
      ['guide/configuration', 'Configuration', '配置'],
      ['concepts/dependency-injection', 'Dependency injection', '依赖注入'],
      ['development/common-tasks', 'Services and composables', '服务与组合式函数'],
      ['development/auto-imports', 'Automatic imports', '自动按需导入'],
      ['guide/authentication', 'Authentication', '认证'],
      ['concepts/permissions', 'Permissions', '权限'],
      ['concepts/localization', 'Localization', '本地化'],
    ]),
    group('Client Services', '客户端服务', [
      ['concepts/state', 'Application configuration and state', '应用配置与状态'],
      ['core/current-user', 'Current user', '当前用户'],
      ['core/http', 'HTTP requests', 'HTTP 请求'],
      ['guide/backend', 'API proxies', 'API 代理'],
      ['core/http-errors', 'Error handling', '错误处理'],
      ['utilities/requests', 'Request lifecycle', '请求生命周期'],
      ['core/multi-tenancy', 'Multi-tenancy', '多租户'],
      ['core/settings-features', 'Settings and features', '设置与功能'],
      ['core/global-features', 'Global features', '全局功能'],
      ['core/event-bus', 'Application events', '应用内事件'],
      ['utilities/dates', 'Dates and time zones', '日期与时区'],
      ['utilities/platform', 'Platform services', '平台服务'],
    ]),
    group('UI Development', '界面开发', [
      ['concepts/routes-and-menu', 'Routes and menus', '路由与菜单'],
      ['core/title-strategy', 'Document titles', '浏览器标题'],
      ['guide/crud-page', 'Page generation', '页面生成'],
      ['utilities/forms', 'Forms and validation', '表单与验证'],
      ['utilities/modals', 'Modal forms', '模态表单'],
      ['utilities/lists', 'List queries', '列表查询'],
      ['utilities/notifications', 'Notifications and confirmation', '通知与确认'],
      ['utilities/page-alerts', 'Page alerts', '页面提示'],
    ]),
    group('Module Development', '模块开发', [
      ['development/module-development', 'Create a reusable module', '创建可复用模块'],
      ['concepts/packages', 'Package dependencies', '包依赖'],
    ]),
  ]),
  group('Application Modules', '应用模块', [
    ['modules/', 'Overview', '概览'],
    ['modules/manual-integration', 'Manual integration', '手工接入'],
    ['modules/account', 'Account', '账户'],
    ['modules/account-pro', 'Account Pro', '账户 Pro'],
    ['modules/identity', 'Identity', '身份管理'],
    ['modules/identity-pro', 'Identity Pro', '身份管理 Pro'],
    ['modules/tenant-management', 'Tenant Management', '租户管理'],
    ['modules/saas', 'SaaS', 'SaaS'],
    ['modules/permission-management', 'Permission Management', '权限管理'],
    ['modules/feature-management', 'Feature Management', '功能管理'],
    ['modules/setting-management', 'Setting Management', '设置管理'],
    ['modules/audit-logging', 'Audit Logging', '审计日志'],
    ['modules/language-management', 'Language Management', '语言管理'],
    ['modules/text-template-management', 'Text Template Management', '文本模板管理'],
    ['modules/openiddict-pro', 'OpenIddict Pro', 'OpenIddict Pro'],
    ['modules/gdpr', 'GDPR', 'GDPR'],
    ['modules/chat', 'Chat', '聊天'],
    ['modules/file-management', 'File Management', '文件管理'],
    ['modules/cms-kit-pro', 'CMS Kit Pro', 'CMS Kit Pro'],
  ]),
  group('Customization', '定制', [
    group('Theme and Layout', '主题与布局', [
      ['concepts/themes', 'Theme overview', '主题概览'],
      ['customization/basic-theme', 'Basic Theme', 'Basic Theme'],
      ['customization/layout', 'Branding and navigation', '品牌与导航'],
      ['customization/create-theme', 'Create a theme', '编写主题'],
    ]),
    group('Module Pages', '模块页面', [
      ['concepts/extensions', 'Extension overview', '扩展概览'],
      ['customization/table-columns', 'Table columns', '表格列'],
      ['customization/entity-actions', 'Row actions', '行操作'],
      ['customization/toolbar-actions', 'Toolbar actions', '工具栏操作'],
      ['customization/form-fields', 'Form fields', '表单字段'],
      ['customization/object-extensions', 'Object extensions', '对象扩展'],
      ['customization/extension-behavior', 'Extension reference', '扩展机制参考'],
    ]),
    ['customization/replacement', 'Replace a component', '替换组件'],
    ['customization/profile-settings', 'Profile and settings tabs', '个人资料与设置页签'],
    ['guide/source-code', 'Customize package source', '定制包源码'],
  ]),
  group('Components', '组件', [
    ['components/', 'Overview', '概览'],
    ...reference.components.map(item => [`components/${item.slug}`, item.name, item.name] as Entry),
  ]),
  group('Testing and Deployment', '测试与部署', [
    ['development/testing', 'Test an application', '测试应用'],
    ['development/deployment', 'Deploy an application', '部署应用'],
    ['development/example-backend', 'Backend for documentation examples', '文档示例后端'],
    ['guide/troubleshooting', 'Troubleshooting', '问题排查'],
  ]),
  group('Release Information', '发布信息', [
    ['release/compatibility', 'Versions and compatibility', '版本与兼容性'],
    ['release/upgrading', 'Upgrade an application', '升级应用'],
    ['release/releases', 'Release notes', '发布记录'],
  ]),
];

export function createFrameworkSidebar(locale: 'en' | 'zh'): DefaultTheme.SidebarItem[] {
  const prefix = locale === 'zh' ? '/zh/' : '/';
  function section(item: Section): DefaultTheme.SidebarItem {
    return {
      text: locale === 'zh' ? item.chinese : item.english,
      collapsed: item.english !== 'Get Started',
      items: item.items.map(child =>
        Array.isArray(child)
          ? { text: child[locale === 'zh' ? 2 : 1], link: prefix + child[0] }
          : section(child),
      ),
    };
  }
  return sections.map(section);
}

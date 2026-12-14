# CMS Kit Pro

## 用途与界面 {#screens}

CMS Kit Pro 用于管理常见问题、投票、订阅和用户反馈。常见问题按分组、章节和问题组织。管理员可以调整投票选项顺序，查询和导出订阅与反馈记录。

| 界面 | 操作 |
| --- | --- |
| 订阅 | 记录、偏好、CSV 模板/导入/导出、失败行下载 |
| 投票 | 定义、至少两个选项、日期、组件选择、结果 |
| FAQ | 分组、章节、有序问题、可视化/Markdown 编辑器 |
| 页面反馈 | 筛选、详情、处理备注、导出、通知收件人 |
| 联系设置 | 收件人及受支持联系行为 |
| URL 转发 | 转发记录及正则预览 |

<DocsImage src="/images/cms-kit.png" alt="VueDemo CMS 管理，示例数据" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

```bash
pnpm add @lsw-abpvue/cms-kit-pro \
  @lsw-abpvue/setting-management
```

```ts
import '@lsw-abpvue/cms-kit-pro/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideSettingManagementConfig } from '@lsw-abpvue/setting-management/config';
import { provideCmsKitProAdminConfig } from '@lsw-abpvue/cms-kit-pro/config';

const providers = [provideSettingManagementConfig(), provideCmsKitProAdminConfig()];
const routes = [
  lazyRoutes('/setting-management', () =>
    import('@lsw-abpvue/setting-management').then(module => module.createSettingManagementRoutes()),
  ),
  lazyRoutes('/cms', () =>
    import('@lsw-abpvue/cms-kit-pro').then(module => module.createCmsKitProAdminRoutes()),
  ),
];
```

模块使用 `CmsKitProUi:*` 文案，模块样式入口包含 FAQ 编辑器样式。

### FAQ 编辑器

打开回答输入框时，页面按需加载 Tiptap 3.35.2（MIT）和 DOMPurify 3.5.1（Apache-2.0）。DOMPurify 会清理编辑器输入和输出的 HTML。可视化和 Markdown 两种模式都将回答以 HTML 格式保存到问题的 `text` 字段。

Markdown 无法表达所有 HTML 格式。切换到 Markdown 再转回 HTML 时，自定义样式和复杂表格的布局可能会变化。这类回答建议使用可视化模式编辑，保存前检查格式。

**升级已有应用时**，请按语言将 `templates/localization/cms-kit-pro/` 中新增的 `CmsKitProUi:Editor*` 工具栏文案合入后端默认应用资源，保留已有翻译并重启后端。CLI 的处理方式见[模块本地化](./manual-integration#module-localization)。

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
| --- | --- | --- |
| `/cms/newsletters` | `CmsKitPro.Admin.NewsletterRecordList` | 订阅记录 |
| `/cms/polls` | `CmsKitPro.Admin.PollList` | 投票 |
| `/cms/faqs` | `CmsKitPro.Admin.FaqSectionList` | FAQ 章节 |
| `/cms/faqs/questions?sectionId=<id>` | `CmsKitPro.Admin.FaqQuestionList` | 章节问题 |
| `/cms/page-feedbacks` | `CmsKitPro.Admin.PageFeedbackList` | 反馈 |
| `/cms/url-shorting` | `CmsKitPro.Admin.ShortenedUrlList` | URL 转发 |

| 对话框 | 组件键 |
| --- | --- |
| 订阅导入 | `CmsKitPro.Admin.NewsletterImport` |
| 投票编辑器 | `CmsKitPro.Admin.PollModal` |
| 章节编辑器 | `CmsKitPro.Admin.FaqSectionModal` |
| 问题编辑器 | `CmsKitPro.Admin.FaqQuestionModal` |
| URL 编辑器 | `CmsKitPro.Admin.ShortenedUrlModal` |
| 反馈通知设置 | `CmsKitPro.Admin.PageFeedbackSettings` |

`/cms` 打开首个可用页面；联系及全局反馈设置位于 Setting Management。

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `CmsKit.Newsletter` | 读取及导出订阅记录 |
| `CmsKit.Newsletter.EditPreferences` / `CmsKit.Newsletter.Import` | 偏好 / 导入 |
| `CmsKit.Poll` | 投票列表/结果，编辑使用 Create、Update、Delete 后缀 |
| `CmsKit.Faq` | FAQ，分组/章节/问题编辑使用 Create、Update、Delete 后缀 |
| `CmsKit.PageFeedback` | 反馈列表 |
| `CmsKit.PageFeedback.Update` / `CmsKit.PageFeedback.Delete` / `CmsKit.PageFeedback.Export` | 处理 / 删除 / 导出反馈 |
| `CmsKit.PageFeedback.Settings` | 通知邮件设置对话框 |
| `CmsKit.PageFeedback.SettingManagement` | 全局反馈设置分类 |
| `CmsKit.SettingManagement` | 联系设置分类 |
| `CmsKit.UrlShorting` | URL 列表，编辑使用 Create、Update、Delete 后缀 |

### 功能

| 界面 | 租户功能 | 全局功能 |
| --- | --- | --- |
| 订阅 | `CmsKitPro.NewsletterEnable` | `CmsKitPro.Newsletter` |
| 投票 | `CmsKitPro.PollEnable` | `CmsKitPro.Polls` |
| FAQ | `CmsKitPro.FaqEnable` | `CmsKitPro.Faq` |
| 反馈 | `CmsKitPro.PageFeedbackEnable` | `CmsKitPro.PageFeedback` |
| 联系 | `CmsKitPro.ContactEnable` | `CmsKitPro.Contact` |
| URL 转发 | `CmsKitPro.UrlShortingEnable` | `CmsKitPro.UrlShorting` |

租户功能未配置时默认允许，值为 `false` 时关闭（不区分大小写）。对应的全局功能也必须启用。API 地址由 `apis.CmsKitAdmin.url` 指定。

### 页面选项

列表及导出使用已应用筛选。新增投票初始包含两个选项、生成的代码与开始时间。

<DocsImage src="/images/modules/cms-poll-editor.png" alt="编辑投票与选项" :width="1440" :height="1000" />

FAQ 问题通过上移/下移排序。通知收件人设置位于 CMS，SMTP 传输设置仍在邮件分类。URL 预览使用浏览器正则语法，保存后的转发由后端执行。

## 常见定制 {#customizations}

| 目标 | 贡献者 / 记录 |
| --- | --- |
| NewsletterRecordList | 列/行操作/工具栏，`NewsletterRecordDto` |
| PollList / PollModal | 列表及新增/编辑字段，`PollDto` |
| FaqSectionList / FaqSectionModal | 列表及新增/编辑字段，`FaqSectionWithQuestionCountDto` |
| FaqQuestionList / FaqQuestionModal | 列表及新增/编辑字段，`FaqQuestionDto` |
| PageFeedbackList | 列/行操作/工具栏，`PageFeedbackDto` |
| ShortenedUrlList / ShortenedUrlModal | 列表及新增/编辑字段，`ShortenedUrlDto` |

表中的组件键都带有 `CmsKitPro.Admin.` 前缀。将 `CmsKitProAdminConfigOptions` 传给 `createCmsKitProAdminRoutes(options)`。

完整例子修改投票结果标签，并通过 `CMS_KIT_PRO_PAGE.execute('results', record)` 打开现有结果视图。将 `InspectPollResults` 加入默认应用资源，把 `cmsPollOptions` 传给路由工厂。

<<< ../../examples/pro-cms-poll-actions.ts

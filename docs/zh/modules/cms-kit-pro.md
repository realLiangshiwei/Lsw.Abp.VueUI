# CMS Kit Pro

`@lsw-abpvue/cms-kit-pro` 提供 ABP 10.7 CMS Kit Pro 的后台管理：订阅、投票、FAQ、页面反馈、联系设置与 URL 转发。本轮不包含基础 CMS 的页面、博客、菜单，也不包含网站前台组件。

后端需安装相应商业模块并启用所需的全局功能和租户功能。前端只消费标准 ABP 接口，不要求增加 Vue 专用 API。应用需已有 core、认证、主题与 Setting Management。

```ts
import '@lsw-abpvue/cms-kit-pro/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideCmsKitProAdminConfig } from '@lsw-abpvue/cms-kit-pro/config';

const providers = [provideCmsKitProAdminConfig()];
const routes = [
  lazyRoutes('/cms', () =>
    import('@lsw-abpvue/cms-kit-pro').then(module => module.createCmsKitProAdminRoutes()),
  ),
];
```

CLI 根据后端 CMS Kit Pro Application 或 HTTP API 引用选择 `cms-kit-pro`。显式使用 `--modules` 时也需选择 `setting-management`。

| 能力 | 路径或入口 | 操作 |
| --- | --- | --- |
| 订阅 | `/cms/newsletters` | 邮箱、偏好与来源筛选；详情、偏好编辑；CSV 导出、导入、模板及失败文件下载 |
| 投票 | `/cms/polls` | 创建、编辑、删除；选项增删排序；时间与显示设置；票数及结果条形图 |
| FAQ | `/cms/faqs` | 分组、章节与问题管理；可视化与 Markdown 编辑；问题上下移动 |
| FAQ 问题 | `/cms/faqs/questions?sectionId=…` | 管理所选章节的问题 |
| 页面反馈 | `/cms/page-feedbacks` | 筛选、详情、处理与备注、删除、Excel 导出、通知邮箱设置 |
| 短链接 | `/cms/url-shorting` | 新增、修改目标、删除及隔离的正则预览 |
| 联系及反馈设置 | 设置 → CMS Pro | 收件邮箱、自动处理、负反馈必须填写备注 |

页面采用统一的标题、主操作和列表面板；FAQ 分组使用可搜索的下拉选择器，选项限高滚动，不随数量增长撑开页面；章节表格占满宽度，操作列在最前面，点击章节名称进入问题管理。反馈的实体与备注筛选可以展开，收起后仍保留已应用条件。

列表、分页和导出使用同一组已应用条件；尚未提交的筛选草稿不改变导出范围。保存失败保留输入和后端字段错误；写入结果未知时先刷新，未知的创建操作返回列表供确认。用户、租户、权限和功能变化会取消过期请求并关闭相应编辑器。

`CmsKitProAdminComponents` 保留官方全部 `CmsKitPro.Admin.*` 替换 key。向 `createCmsKitProAdminRoutes` 传入五类贡献者：`entityActionContributors`、`entityPropContributors`、`toolbarActionContributors`、`createFormPropContributors` 与 `editFormPropContributors`。列表及表单使用对应的生成 DTO，操作可通过 `CMS_KIT_PRO_PAGE` 调用页面命令。对象扩展及未显示的扩展值在编辑后保留。生成代理从 `/proxy` 导入，共享功能状态从 `/common` 或 `/config` 导入。

权限沿用 `CmsKit.*`，功能沿用 `CmsKitPro.*Enable`，同时检查对应全局功能。联系设置的实际权限是 `CmsKit.SettingManagement`。反馈全局设置使用 `CmsKit.PageFeedback.SettingManagement`，通知邮箱设置使用 `CmsKit.PageFeedback.Settings`。

FAQ 按需加载 `@toast-ui/editor` 3.2.2（MIT），关闭使用统计；编辑器样式包含于模块样式文件。正则预览在有时间限制的独立任务中运行，浏览器预览不替代后端 .NET 匹配规则。界面使用后端 `CmsKit` 及继承资源的本地化文案，不安装前端翻译字典。

CLI 将 `templates/localization/cms-kit-pro` 的 `CmsKitProUi:*` 文案合并到后端应用本地化资源，补齐 FAQ、导入、筛选和状态等显示文字，保留已有翻译。扩展操作的官方 `text` 标识不变，显示标签通过 `displayText` 提供。直接安装时请将这些语言文件合并到 `Domain.Shared/Localization/{ApplicationName}`。订阅分页接口不支持全量排序，因此该页不提供排序按钮。

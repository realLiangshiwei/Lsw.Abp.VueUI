# 添加工具栏命令

在 Users 标题旁添加命令，可以先统计当前页，也可以接入配套报告服务。

## 效果

<DocsImage src="/images/customization/toolbar-action.png" alt="Users 工具栏中的贡献命令" :width="1440" :height="1000" />

## 1. 添加操作

保存为 `src/identity-options.ts`，该操作报告当前页显示的记录数。

<<< ../../examples/user-toolbar.ts

## 2. 注册到已有路由

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { userToolbar } from './identity-options';

const identityRoute = lazyRoutes('/identity', () =>
  import('@lsw-abpvue/identity').then(module => module.createIdentityRoutes(userToolbar)),
);
```

用 identityRoute 替换已有 Identity 路由，保留 provideIdentityConfig，并在后端资源增加 BookStore::CurrentPageCount、BookStore::CurrentPageCountMessage。

## 调用报告服务

先安装[教学后端](/zh/development/example-backend)的 ReportAppService，按当前租户与 UTC 年份统计 catalogue 记录。复制以下两个文件，把路由选项换为 reportToolbar，并增加 BookStore::Report、ReportTotal。

<<< ../../examples/report-service.ts

<<< ../../examples/report-toolbar.ts

## 操作选项与上下文

text 标识操作，displayText 改可见标签，icon 设置图标，permission、visible 控制可用性，component 提供自定义 Vue 控件。action 插槽只覆盖一个工具栏实例。

`ToolbarAction<readonly R[]>` 的 PropData.record 是当前页数组，通过 getInjected 解析页面命令。已选 id 由页面选择状态持有，busy 与刷新由命令负责，详见 [PageToolbar](/zh/components/page-toolbar)。

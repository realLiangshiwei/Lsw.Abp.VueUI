# 添加表格列

为 Identity Users 添加 Contact 联系链接，替换单独的邮箱列，继续使用内置列表、分页与编辑器。

## 效果

<DocsImage src="/images/customization/user-columns.png" alt="Users 中的自定义 Contact 列" :width="1440" :height="1000" />

## 1. 创建单元格

保存为 `src/components/ContactCell.vue`，将邮箱渲染为链接，空地址显示横线。

<<< ../../examples/ContactCell.vue

## 2. 定义列

保存为 `src/identity-options.ts`，将组件导入改为 `./components/ContactCell.vue`。贡献者删除 email，在 userName 后插入 contact。

<<< ../../examples/user-columns.ts

## 3. 应用选项

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { userColumns } from './identity-options';

const identityRoute = lazyRoutes('/identity', () =>
  import('@lsw-abpvue/identity').then(module => module.createIdentityRoutes(userColumns)),
);
```

用 identityRoute 替换路由数组中的原 Identity 注册，启动时保留 provideIdentityConfig。打开 `/identity/users` 查看链接。

contact 是内部列名，显示标题复用现有 Email address 文本，因此截图中标题仍为 Email address。

## 列选项

| 选项 | 用途 |
| --- | --- |
| name / displayName | 稳定标识与本地化标题 |
| isExtra | 读取 extraProperties[name] |
| valueResolver | 从记录派生文本，可返回值、Promise、Ref 或 getter |
| component | Vue 富单元格，接收 record/index/prop/value |
| sortable / columnWidth | 后端排序字段与宽度提示 |
| permission / columnVisible | 显示整列 |
| visible | 显示某一行的值 |

Contact 是派生列，后端没有对应排序字段，因此 sortable 保持 false。单个表格实例可用 cell-{name} 插槽；定制可复用模块时使用贡献者。另见[列表排序](./extension-behavior#list-operations)。

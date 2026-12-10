<script setup>
import Example from '../../examples/CustomizationActionsExample.vue';
</script>

# 定制行操作

为单个用户添加命令，或替换已有操作并复用模块编辑器。

## 效果

<DocsImage src="/images/customization/row-action.png" alt="复用 Users 贡献者的本地行操作" :width="960" :height="620" />

## 替换编辑操作

示例仅对启用用户显示编辑，并调用已有 USERS_PAGE 编辑命令。保存为 src/identity-options.ts。

<<< ../../examples/user-actions.ts

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { userActions } from './identity-options';

const identityRoute = lazyRoutes('/identity', () =>
  import('@lsw-abpvue/identity').then(module => module.createIdentityRoutes(userActions)),
);
```

替换已有 Identity 路由，保留 provideIdentityConfig。

## 打开详情对话框

复制下面的服务和包装组件，调整服务导入，把 userDetails 传给 createIdentityRoutes，并增加 BookStore::Details 文本。包装组件保留原 UsersPage，在旁边呈现详情对话框。

<<< ../../examples/user-details.ts

<<< ../../examples/UsersPageWithDetails.vue

在模块启动后注册包装组件：

```ts
import { inject, provideAppInitializer, ReplaceableComponentsService } from '@lsw-abpvue/core';
import { IdentityComponents } from '@lsw-abpvue/identity';
import UsersPageWithDetails from './components/UsersPageWithDetails.vue';

export const detailsPage = provideAppInitializer(() => {
  inject(ReplaceableComponentsService).add({
    key: IdentityComponents.Users,
    component: UsersPageWithDetails,
  });
});
```

将初始化器保存为 `src/details-page.ts`，在 main.ts 导入 `detailsPage`，加入 Identity 配置之后的已有启动 providers。

## 操作参考

EntityAction 接收含 record、getInjected 的 PropData。text 是稳定操作 key，displayText 改标签；permission、visible 过滤操作，icon 设置图标，showOnlyIcon 使用本地化 text 命名。

替换时先按稳定 text key 删除，再插入新项；addBefore、addAfter 用于相对排序。确认、busy 和刷新归页面命令负责。应用表格的普通 RowAction 直接接收记录，另见 [GridActions](/zh/components/grid-actions)。

## 本地体验

<ClientOnly><DocsDemo :example="Example" note="使用同一贡献者和组件 API 的本地数据演示。" /></ClientOnly>

<details>
<summary>本地演示完整源码</summary>

<<< ../../examples/CustomizationActionsExample.vue

</details>

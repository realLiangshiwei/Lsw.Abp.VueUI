<script setup>
import Example from '../../examples/CustomizationWrapperExample.vue';
</script>

# 包装或替换组件

通过包装在内置页周围增加内容，或用替换组件实现不同页面结构。

## 效果

<DocsClip src="/media/customization/page-wrapper.webm" poster="/images/customization/page-wrapper.png" label="切换原始表格与注册的页面包装组件" :width="960" :height="620" />

本地表格预览通过 Original page 和 Add notice 切换注册组件；下面将同样方式接入真实 Users 页面。

## 在 Users 上方增加说明

保存为 src/components/UsersPageWithNotice.vue，直接导入原 UsersPage，保留列表和编辑器。

<<< ../../examples/UsersPageWithNotice.vue

增加 BookStore::UsersNotice，在模块默认项之后注册：

```ts
import { inject, provideAppInitializer, ReplaceableComponentsService } from '@lsw-abpvue/core';
import { IdentityComponents } from '@lsw-abpvue/identity';
import UsersPageWithNotice from './components/UsersPageWithNotice.vue';

export const replaceUsers = provideAppInitializer(() => {
  inject(ReplaceableComponentsService).add({
    key: IdentityComponents.Users,
    component: UsersPageWithNotice,
  });
});
```

将初始化器保存为 src/replace-users.ts，在 main.ts 导入 replaceUsers，加入现有启动 providers，放在 Identity 配置之后。保留现有 Identity 路由。

## 保留扩展点的完整替换

这个替代页面持有列表、编辑器，并提供默认操作使用的 USERS_PAGE 命令。它加载完整用户和角色详情，保存 roleNames、concurrencyStamp，并打开权限管理。

<<< ../../examples/UsersReplacement.vue

保存为 UsersReplacement，在相同注册初始化器中改用该组件。保留 Identity 配置、路由和 Permission Management 依赖。路由提供已组装扩展列表，替换组件提供页面状态与命令。

## 替换单个主题控件

```ts
import { provideThemeComponents } from '@lsw-abpvue/theme-shared';
import MyDatePicker from './components/MyDatePicker.vue';

const datePickerOverride = provideThemeComponents({ AbpDatePicker: MyDatePicker });
```

将 `datePickerOverride` 放在主题提供者之后。`MyDatePicker` 应实现 [DatePicker](/zh/components/date-picker) 约定的属性、事件和插槽。共享控件通过 `provideThemeComponents` 注册，页面和布局组件通过 `ReplaceableComponentsService` 注册。

## 选择扩展方式

| 改动 | 方式 |
| --- | --- |
| 字段、列或命令 | 贡献者 |
| 单页单元格、控件 | 插槽 |
| 页面周围附加内容 | 包装 |
| 不同页面流程 | 完整替换 |
| 在应用中自行维护包的实现 | [复制包源码](/zh/guide/source-code) |

贡献注册见[扩展](/zh/concepts/extensions)，控件注册表见[主题](/zh/concepts/themes)。

## 本地体验

<ClientOnly><DocsDemo :example="Example" note="使用替换注册表的本地表格演示。" /></ClientOnly>

<details>
<summary>本地演示完整源码</summary>

<<< ../../examples/CustomizationWrapperExample.vue

</details>

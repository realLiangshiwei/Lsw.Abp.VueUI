# 实现主题

如果你希望用另一套 UI 库渲染已有模块，可以创建自己的主题包。只需更换某个控件时，请参考[替换单个主题控件](./replacement#替换单个主题控件)。

## 1. 实现控件

`@lsw-abpvue/theme-shared` 的 `ABP_COMPONENT_KEYS` 列出主题需要实现的 13 个控件。可以从 [Input](/zh/components/input)、[Select](/zh/components/select) 等表单控件开始，再实现 [Tree](/zh/components/tree)、[Modal](/zh/components/modal) 等交互更复杂的控件。

- 使用共享包定义的属性、事件和插槽类型。按[组件文档](/zh/components/)约定的类型发出模型更新事件。
- 将字段标签和错误提示关联到实际的输入控件，保留键盘操作和焦点管理。
- 用 `useModal` 处理未保存的更改和提交中的关闭请求。页脚的取消按钮调用插槽提供的 `close`。

将 UI 库、样式和图标依赖留在主题包内。业务模块继续从 `@lsw-abpvue/theme-shared` 导入控件，详见[包依赖](/zh/concepts/packages)。

## 2. 注册控件与布局

为 `application`、`account` 和 `empty` 三种[布局](/zh/concepts/themes#route-layout)分别提供 Vue 组件，通过默认插槽渲染页面内容。下面的 `provideCustomTheme` 将控件和布局一起注册到应用。

<<< ../../examples/custom-theme.ts

在 `src/main.ts` 的 `providers` 中将 `provideAbpThemeBasic()` 换成 `provideCustomTheme(controls, layouts)`，并导入新主题的样式。如果布局使用其他组件键，可以通过 `@lsw-abpvue/core/router` 的 `DYNAMIC_LAYOUTS` 配置映射。

## 3. 显示导航与反馈

应用布局从 `RoutesService` 读取侧栏菜单，从 `NavItemsService` 读取顶栏条目，从 `UserMenuService` 读取用户菜单。

为通知、确认框和页面提示提供显示组件。组件和对应服务要处于同一个注入作用域，才能共享状态。下表列出了 Basic Theme 的实现，供实现新布局时参考。

| 服务 | Basic Theme 组件 |
| --- | --- |
| `ToasterService` | [`AbpToastHost`](/zh/components/toast-host) |
| `ConfirmationService` | [`AbpConfirmHost`](/zh/components/confirm-host) |
| `PageAlertService` | `AbpPageAlerts` |

## 4. 验证主题

使用 `@lsw-abpvue/theme-shared/testing` 中的 `ThemeUnderTest` 描述新主题，传给 `runThemeContractTests` 运行控件契约测试。再打开一个已有模块，检查导航、编辑表单、取消确认和保存通知。

# 主题

主题为同一套应用与模块代码提供控件和布局。theme-shared 定义契约，Basic Theme 是默认实现。

## 选择改动范围

| 改动 | 配置 |
| --- | --- |
| 品牌与强调色 | [Basic Theme](/zh/customization/basic-theme) |
| 侧栏、顶栏或用户菜单 | [品牌与菜单](/zh/customization/layout) |
| 单个共享控件 | provideThemeComponents |
| 页面或外壳组件 | ReplaceableComponentsService |
| 其他 UI 体系 | [实现主题](/zh/customization/create-theme) |

## 控件与布局

模块从 theme-shared 导入控件。已注册主题实现十三个控件，包括 [Input](/zh/components/input)、[Select](/zh/components/select)、[Tree](/zh/components/tree)、[Modal](/zh/components/modal)，各主题保留一致 props、模型、事件和插槽。

路由 meta.layout 选择 application、account 或 empty。主题呈现 Core 菜单数据并包含反馈宿主，启动时注册提供者并导入样式。

## 服务与呈现

ToasterService、ConfirmationService、PageAlertService 持有反馈状态，由主题渲染器展示。Basic Theme 应用布局已提供默认宿主，自定义布局在同一注入作用域提供相应渲染器。

主题包持有视觉库依赖，业务模块依赖共享契约，由宿主选择主题，详见[包边界](./packages)。

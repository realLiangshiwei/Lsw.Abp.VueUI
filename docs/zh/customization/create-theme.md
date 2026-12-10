# 实现主题

创建提供共享控件和三种布局的主题包，继续使用已有模块页面。

## 主题覆盖范围

<DocsImage src="/images/customization/custom-theme.png" alt="应用主题中的共享控件" :width="1440" :height="1000" />

主题提供 ABP_COMPONENT_KEYS 中的十三个控件，以及 application、account、empty 布局。[组件指南](/zh/components/) 展示每个控件的模型、插槽与交互。

## 1. 实现控件

使用 theme-shared 的 props、emits、slots 类型。控件保持受控模型，发出约定值，转发字段标签、错误属性，并实现键盘与焦点行为。useModal 提供共用 dirty、busy 关闭语义，在页脚公开受保护 close。

视觉库、CSS 和图标放在主题包，模块页面从 theme-shared 导入共享控件。

## 2. 注册控件与布局

<<< ../../examples/custom-theme.ts

用 provideCustomTheme(controls, layouts) 替换启动提供者中的 provideAbpThemeBasic。布局映射使用 application、account、empty；core/router 的 DYNAMIC_LAYOUTS 可提供其他映射。在 main.ts 导入主题样式。

## 3. 呈现导航与反馈

布局通过默认插槽接收页面内容。RoutesService 提供侧栏数据，NavItemsService 提供顶栏条目，UserMenuService 提供账户命令；应用布局还呈现对应的 toast、确认与页面提醒宿主。

使用 theme-shared/testing 的 runThemeContractTests 与 ThemeUnderTest 适配器，再在新主题查看模块页面。较小改动可从 [Basic Theme](./basic-theme) 或[单控件替换](./replacement)开始。

# 定制品牌与菜单

修改应用品牌，增加侧栏页面，并在顶栏和用户菜单放置链接、命令。

## 效果

<DocsImage src="/images/customization/navigation.png" alt="自定义品牌、Support 侧栏分组、Help 顶栏链接和 My activity 用户命令" :width="1440" :height="1000" />

## 选择菜单位置

| 位置 | 配置方式 |
| --- | --- |
| 侧栏层级 | RoutesService |
| 顶栏条目、控件 | NavItemsService |
| 用户菜单命令 | UserMenuService |
| Logo、外壳标记 | ThemeBasicComponents 替换 key |

name 标识条目，parentName 设置父级，order 排同级，requiredPolicy、visible 控制可用性；侧栏 path 连接实际 Vue Router 记录。

## 1. 设置品牌

在 dynamic-env.json 设置 application.name、application.logoUrl，将 logo 放入 public，使用包含实际子路径的部署 URL。需要更丰富标记时，复制为 src/components/BrandLogo.vue。

<<< ../../examples/BrandLogo.vue

## 2. 创建顶栏链接

保存为 src/components/HelpNavItem.vue，呈现列表项、RouterLink 与角标。

<<< ../../examples/HelpNavItem.vue

## 3. 注册导航

保存为 src/custom-navigation.ts，调整两项组件导入，将 customNavigation 放在路由、主题和模块提供者之后。创建实际 /help、/activity 路由，并增加 BookStore 的 Support、Help、New、Activity 文本。

<<< ../../examples/custom-navigation.ts

示例创建 Support → Help、移动 Identity、添加顶栏组件，并在已登录时显示 My activity。用户菜单通过 action 调用 router.push。

## 修改条目或替换外壳部件

按 name patch 修改文字、图标、顺序；remove([name]) 删除分支。component 顶栏项自行渲染链接，命令项使用 action。

ThemeBasicComponents 提供 Logo、Routes、NavItems、ApplicationLayout，在主题默认项之后注册[替换](./replacement)。完整应用布局呈现路由内容、面包屑、导航与反馈宿主。

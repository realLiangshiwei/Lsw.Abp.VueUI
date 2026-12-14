# 主题

主题决定页面布局和控件的外观。业务模块使用 `@lsw-abpvue/theme-shared` 定义的控件接口，具体实现由主题提供。这样，同一套模块页面可以使用不同的主题。

CLI 创建的应用默认使用基于 Bootstrap 的 [Basic Theme](/zh/customization/basic-theme)。

## 定制方式

| 目标 | 指南 |
| --- | --- |
| 修改标志、强调色或明暗模式 | [配置 Basic Theme](/zh/customization/basic-theme) |
| 调整侧栏、顶栏或用户菜单 | [品牌与菜单](/zh/customization/layout) |
| 为一个页面选择布局 | [路由布局](#route-layout) |
| 在整个应用中更换日期选择器等控件 | [替换单个主题控件](/zh/customization/replacement#替换单个主题控件) |
| 改变某个页面或布局组件的结构 | [包装或替换组件](/zh/customization/replacement) |
| 使用另一套 UI 库实现控件与布局 | [实现主题](/zh/customization/create-theme) |

## 路由布局 {#route-layout}

通过路由的 `meta.layout` 选择页面布局。Basic Theme 提供三种布局。

| `meta.layout` | 页面内容 |
| --- | --- |
| `application` | 侧栏、顶栏、面包屑和业务页面 |
| `account` | 标志、语言选择器和居中的账户表单 |
| `empty` | 仅显示页面内容，隐藏应用导航 |

例如，要查看首页隐藏导航后的效果，在生成项目的 `src/routes.ts` 中找到 `routes` 数组，在数组定义后添加一条路由。

```ts
routes.push({
  path: '/preview',
  component: HomePage,
  meta: { layout: 'empty' },
});
```

分别打开 `/` 和 `/preview`。两条路由使用同一个 `HomePage` 组件，只有布局不同。更改布局不会改变路由权限。

`src/App.vue` 中的 `AbpDynamicLayout` 先从当前路由向父级查找最近的布局设置，再查找[菜单树](./routes-and-menu)。如果都没有指定布局，生成的应用默认使用 `application`。

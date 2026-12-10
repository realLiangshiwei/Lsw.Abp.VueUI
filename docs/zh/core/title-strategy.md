# 浏览器标题

标题策略根据路由标题与应用名称生成浏览器页签标题。路由标题、页面标题和菜单标签分别配置。

## 声明路由标题

```ts
const route = {
  path: '/books',
  component: () => import('../pages/BooksPage.vue'),
  meta: { title: 'BookStore::Menu:Books' },
};
```

应用名为 BookStore、翻译后的路由标题为 Books 时，默认结果是 Books | BookStore。路由标题会本地化，应用名称按普通文本使用；缺少路由标题则显示应用名。使用 Vue Router 合并后的活动 meta，子路由需要不同标题时应明确声明。

## 导航与语言更新

策略在导航成功与语言变化后更新，导航被拒绝时保留当前页标题。统一由策略写入 document title，使重定向和语言变化使用同一格式。

## 移除应用后缀

在 Core 的 withOptions 中设置 disableProjectNameInTitle: true。有标题路由只显示翻译后的标题，无标题路由仍显示应用名。这是根选项，不是路由元数据，也不会改变品牌展示或把应用名本地化。

## 提供自定义策略

<<< ../../examples/custom-title.ts

示例把 withTitleStrategy(CustomTitleStrategy) 交给 provideAbpRouter，并在宿主提供者中注册 initializeCustomTitle。它让应用名在前，并显式监听语言变化。替换实现 setTitle(string | undefined)，替换 Token 也意味着接管默认策略原来提供的行为。

## 注册与清理策略

使用 DocumentService，并随服务清理本地化订阅。在路由器首次解析前注册策略，参阅[路由](/zh/concepts/routes-and-menu)和[本地化](/zh/concepts/localization)。

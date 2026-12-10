# 5. 删除图书与应用权限

本章添加带确认的删除操作，并让页面命令遵循当前登录用户的权限。示例后端已经定义了策略，我们将 Vue 页面连接到这些策略。

## 将工作区移到组件中

创建 `vue/src/components/BookWorkspace.vue`，内容如下。它延续上一章的页面，将 Edit 按钮换成操作菜单，只放入有权限的命令：

<<< ../../../examples/book-store/components/BookWorkspace.vue

保留上一章的 `src/components/BookEditor.vue`。工作区现在传入 `enforce-permissions`，让编辑器的打开和保存方法同时检查操作策略与作者读取权限。

然后将 `vue/src/pages/BooksPage.vue` 替换为这个小型页面边界：

<<< ../../../examples/book-store/pages/BooksPagePermissions.vue

包装页只在用户已登录并有图书读取权限时渲染工作区。用户、租户或相关授权变化后，key 会变化，新上下文获得新的列表和编辑器，不再沿用上一上下文的记录或草稿。旧工作区销毁时取消尚未完成的操作。列表与表单仍然是前面章节实现的组件。

## 理解操作与确认

`actions` 根据当前授权计算。编辑还需要 `BookStore.Authors`，因为编辑器要读取作者选项；删除只需要图书删除策略。两个操作都不可用时，操作列也会消失。`AbpGridActions` 不会自动过滤传入的普通操作数组。

`deleteBook` 等待警告确认框的结果，只有 `ConfirmationStatus.confirm` 才能继续删除。关闭对话框或取消都会直接返回。确认后再次检查策略，因为对话框打开期间用户可能离开工作区或失去权限。DELETE 成功后显示提示并重新加载第一页，同时更新总数。

前端检查改善导航与反馈。后端 `BookAppService` 独立检查 `BookStore.Books` 和相应写入策略，隐藏按钮本身不是授权边界。表达式、响应式检查和路由行为见[权限专题](/zh/concepts/permissions)。

## 保留路由保护

在 `vue/src/routes.ts` 找到已有的 `/books` 路由，保留以下配置：

```ts
{
  path: '/books',
  component: () => import('./pages/BooksPage.vue'),
  meta: {
    title: 'BookStore::Menu:Books',
    requiredPolicy: 'BookStore.Books',
    routes: { name: 'BookStore::Menu:Books', order: 2, iconClass: 'bi bi-book' },
  },
},
```

`requiredPolicy` 保护导航，同时过滤菜单入口。菜单名称使用本地化资源，策略名称则是后端的精确标识。完整元数据模型见[路由与菜单](/zh/concepts/routes-and-menu)。

## 体验只读角色

用 admin 登录，进入 **Administration → Identity management → Roles**。创建 `book-reader` 角色，打开 Permissions 操作，只授予 **BookStore → Book Management**，不授予 Create/Edit/Delete。再到 Users 创建拥有该角色的用户，退出后使用新用户登录。保留管理员账号的权限，以便继续教程。

只读用户应看到列表，但看不到 New book 与写入操作。如果要创建编辑角色，除了需要的图书写入策略，还要授予 `BookStore.Authors`（作者读取），否则编辑器无法请求作者选项。

<DocsImage src="/images/tutorials/book-store/permissions.png" alt="只读角色下的图书页" :width="1440" :height="1000" />

重新用 admin 登录，创建一条容易识别的测试图书，再从 Actions 删除。先取消一次保留记录，再确认删除，列表会重新加载并显示新总数。

[← 图书编辑器](./book-editor) · [下一章：本地化与最终页面 →](./localization)

# 5. 删除图书与权限控制

保留[上一章的编辑器](./book-editor)，为图书添加 **Delete** 操作和删除确认框。再用读者账号打开同一页，确认读者只能浏览图书。

## 保留路由保护

在 `vue/src/routes.ts` 中找到已有的 `/books` 路由，对照下面的代码检查元数据。整个应用只需要这一条图书路由。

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

`requiredPolicy` 同时控制路由访问和侧边栏菜单的可见性。`BookStore.Books` 必须与后端的权限名完全一致。`BookStore::Menu:Books` 是菜单文字的本地化键。其他配置见[路由与菜单](/zh/concepts/routes-and-menu)。

## 只显示用户有权执行的操作

在 `vue/src/components` 中新建 `BookWorkspace.vue`。这个组件把表格、分页器和编辑器放在一起，并用 **Actions** 菜单替换原来的 **Edit** 按钮。

::: details 展开 BookWorkspace.vue 完整代码
<<< ../../../examples/book-store/components/BookWorkspace.vue
:::

先看 `canCreate` 和 `actions`。对于已经拥有 `BookStore.Books` 权限的用户，页面会根据下面的授权情况显示操作。

- **New book** 需要 `BookStore.Books.Create` 和 `BookStore.Authors`。
- **Edit** 需要 `BookStore.Books.Edit` 和 `BookStore.Authors`。
- **Delete** 需要 `BookStore.Books.Delete`。

新建和编辑图书都要加载作者列表，所以这两项操作都需要 `BookStore.Authors`。给 `BookEditor` 传入 `enforce-permissions` 后，编辑器会在打开和保存时再次检查权限。

`BookWorkspace` 把用户有权执行的操作传给 `AbpGridActions`。如果用户既不能编辑也不能删除，页面就隐藏整个操作列。后端仍会对每个请求执行[权限检查](/zh/concepts/permissions)。

## 确认后再删除

在 `deleteBook` 中，警告框会显示即将删除的书名。调用 `books.delete` 前，代码会先检查用户的选择。

```ts
if (
  answer !== ConfirmationStatus.confirm ||
  lifetime.signal.aborted ||
  !permission.isGranted('BookStore.Books.Delete')
)
  return;
```

关闭弹窗或点击 **Cancel** 都会保留图书。即使用户点击了确认，也要检查当前组件仍在使用、用户仍有删除权限，才会发出请求。删除成功后，页面显示成功提示，并通过 `list.get()` 重新加载第一页和图书总数。

## 切换用户时重置页面

将 `vue/src/pages/BooksPage.vue` 替换为下面的代码。

<<< ../../../examples/book-store/pages/BooksPagePermissions.vue

`canRead` 只允许已登录且拥有 `BookStore.Books` 权限的用户查看图书。用户、租户或相关授权变化时，`sessionKey` 也会改变。Vue 随即卸载旧组件，清除原有列表和草稿，取消未完成的请求。

## 体验只读角色

1. 用开发管理员账号打开 **Administration → Identity management → Roles**，创建名为 `book-reader` 的角色。
2. 打开该角色的 **Permissions**。在 **BookStore** 下勾选 **Book Management**，让 **Create**、**Edit** 和 **Delete** 保持未选中。
3. 在 **Users** 中单独创建一个测试用户，只分配 `book-reader` 角色。保留管理员账号的原有权限。
4. 退出后用测试用户登录，打开 **Books**。此时应该能查看表格和翻页，但看不到 **New book** 按钮和 **Actions** 列。

<DocsImage src="/images/tutorials/book-store/permissions.png" alt="读者可以浏览图书，页面上没有新建按钮和操作列" :width="1440" :height="1000" />

## 用管理员账号验证删除操作

1. 切回管理员账号，新建一本名为 `Delete me` 的临时图书。
2. 在这本书所在行选择 **Actions → Delete**。核对确认框里的书名，点击 **Cancel**。这本书应该仍在列表中。
3. 再次删除并确认。这本书应该从列表中消失，下一次列表请求返回的 `totalCount` 也会减少 1。

删除确认框已经能把书名填进本地化消息里了。接下来[添加自己的翻译](./localization)，并按语言显示价格和日期。

# 4. 新建与编辑图书

在[图书列表](./book-list)上方加入 **New book** 按钮，在每一行加入 **Edit** 按钮。两个按钮共用同一张表单。我们会用它录入一本书、修改价格，再确认改动已经保存。

## 添加编辑器组件

在 `vue/src/components` 中新建 `BookEditor.vue`。如果还没有这个目录，先创建目录，再复制下面的完整代码。

::: details 展开 BookEditor.vue 完整代码
<<< ../../../examples/book-store/components/BookEditor.vue
:::

先看文件末尾的 `open` 方法。它会通过 `AuthorService` 加载可选作者。新建图书时，表单会重置为空值。传入已有记录时，编辑器会同时请求作者列表和 `books.get(record.id)`，再把保存过的值填入表单。

## 理解五个字段

新建和编辑图书时都要提交 `CreateUpdateBookDto`。对照 `useAbpForm` 中的控件，看看这五个字段分别提交什么值。

| 字段 | 控件 | 提交给 API 的值 |
| --- | --- | --- |
| `name` | `AbpInput` | 书名，必填，最多 128 个字符 |
| `authorId` | `AbpSelect` | 所选作者的 ID |
| `type` | `AbpSelect` | `BookType` 的数值 |
| `publishDate` | `AbpDatePicker` | `YYYY-MM-DD` 格式的日期 |
| `price` | 数字输入框 `AbpInput` | 价格，数值类型 |

作者下拉框显示姓名。示例中的作者很少，一次请求就能取完。作者较多时，可以改用支持分页的作者选择器。

表单会拦截负数。后端的 `[Required]` 不限制最小值，如果业务上要求价格非负，还要在服务端校验。

## 将页面连接到编辑器

将 `vue/src/pages/BooksPage.vue` 替换为下面的文件。本章继续使用开发管理员账号。后端已经在检查权限，下一章再启用编辑器的 `enforcePermissions` 选项。

::: details 展开 BooksPage.vue 完整代码
<<< ../../../examples/book-store/pages/BooksPageEditor.vue
:::

在表格和分页器下方找到这一行。

```vue
<BookEditor ref="editor" @saved="list.get()" />
```

页面通过 Vue 的 `useTemplateRef('editor')` 访问编辑器公开的 `open` 方法。点击 **New book** 时调用 `open()`，点击 **Edit** 时调用 `open(row)`。

点击 **Save** 时，`form.validate()` 会先校验表单。新建图书时，编辑器调用 `create(input)`，编辑已有图书时调用 `update(id, input)`。保存成功后，编辑器关闭弹窗、显示成功提示并触发 `saved` 事件。上面的事件处理函数会重新加载**第一页**。

## 创建第一本书

1. 点击 **New book**。书名填写 `Learning Vue with ABP`，选择作者、类型和出版日期，价格填 `29.90`。
2. 点击 **Save**，确认出现成功提示。新书会按当前排序出现在列表里。如果第一页没有，可以增大每页条数或翻页查找。
3. 点击这本书所在行的 **Edit**，确认作者和日期已选中。将价格改为 `24.90`，再次保存。
4. 刷新浏览器，重新找到这本书，确认显示的仍是修改后的价格。

<DocsImage src="/images/tutorials/book-store/book-editor.png" alt="图书编辑器中的书名、作者、类型、出版日期和价格字段" :width="1440" :height="1000" />

再次点击 **Edit**，清空书名后点击 **Save**。书名下方应该出现错误提示，**Network（网络）** 面板中应该没有新的保存请求。点击 **Cancel**，确认放弃修改。

::: details 编辑器如何处理校验错误和未保存的修改
每个输入框都会更新对应的控件值，例如 `form.controls.name.value`。`AbpFormField` 将输入框与错误提示关联起来。如果后端拒绝保存，弹窗会保留草稿，`useServerValidation(form)` 会将字段错误关联到对应控件。详见[表单](/zh/utilities/forms)。

`form.reset(...)` 会记录表单的初始值。点击 **Cancel** 时，弹窗的 `close()` 会检查 `form.dirty`，有改动时才会询问是否放弃。详见[模态框行为](/zh/utilities/modals)。
:::

先保留这本新书。接下来[加入删除操作和权限控制](./permissions)，看看读者登录后能做哪些操作。

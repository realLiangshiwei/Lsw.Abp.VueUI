# 4. 新建与编辑图书

列表已经可以读取图书。现在添加模态表单，用它新建一本书，也能重新打开已有图书进行编辑。同一个编辑器组件处理这两种操作。

## 添加编辑器组件

创建 `vue/src/components/BookEditor.vue`，内容如下：

<<< ../../../examples/book-store/components/BookEditor.vue

编辑器拥有自己的模态框、选中记录、表单值和保存请求。页面通过公开的 `open()` 打开它，并在收到 `saved` 事件后刷新列表。

本章使用已初始化的管理员，暂时不启用 `enforcePermissions`。下一章会开启它，并为页面操作应用对应策略。后端从始至终都会检查每个请求的权限。

## 理解五个字段

后端的 `CreateUpdateBookDto` 要求 `name`、`authorId`、`type`、`publishDate` 和 `price`。新建时重置这五个字段，编辑时从 `books.get(id)` 的结果映射它们，不会把表格行原样发回后端。

| 字段     | 控件              | 发给 API 的值             |
| -------- | ----------------- | ------------------------- |
| 书名     | `AbpInput`        | 必填文本，最多 128 个字符 |
| 作者     | `AbpSelect`       | 所选作者的 GUID           |
| 类型     | `AbpSelect`       | 生成的数值型 `BookType`   |
| 出版日期 | `AbpDatePicker`   | `YYYY-MM-DD` 日期字符串   |
| 价格     | 数值型 `AbpInput` | 数值，本界面提供非负反馈  |

这套后端已经包含作者和图书作者关系。`open()` 从 `AuthorService` 读取种子作者，编辑时并行读取完整图书。作者选择器显示 `name`，提交 `id`。教程的小数据集能放在这次查询的一页中；正式应用的作者目录应采用分页查询，避免无限增长的下拉列表。

客户端价格规则是本界面的选择。生成后端价格属性上的 `[Required]` 不会约束非负；如果它是领域规则，需要在服务端补上相应校验。

`form.controls.name.value` 是可写的控件值；`form.reset(...)` 还会建立未修改的初始状态。`form.validate()` 展示错误并阻止无效请求。字段从 `AbpFormField` 获取生成的 id 与错误描述关联。完整控件模型见[表单专题](/zh/utilities/forms)。

## 将页面连接到编辑器

将 `vue/src/pages/BooksPage.vue` 替换为：

<<< ../../../examples/book-store/pages/BooksPageEditor.vue

工具栏不传记录，调用 `editor.open()` 新建；行内 **Edit** 按钮传入图书，编辑器会先加载详情、重置表单，再打开模态框。Vue 3.5 的 `useTemplateRef` 提供带类型的组件实例。

保存时，编辑器先收窄可为空的日期、类型和价格，再构造 `CreateUpdateBookDto`。存在选中图书 id 时调用 `update(id, input)`，新书则调用 `create(input)`。只有成功才关闭模态框、显示成功提示并发出 `saved`；父页面随后调用 `list.get()` 获取新数据。

失败时保留草稿。`useServerValidation(form)` 会将后端成员错误关联到控件。应用已有的 HTTP 错误处理器负责报告请求失败，编辑器无需再弹一次通用错误。

取消按钮使用模态框插槽提供的 `close()`，配合 `:dirty="form.dirty"`，在丢弃修改前询问用户。保存成功则直接关闭，因为已经没有未保存内容。完整机制见[模态框专题](/zh/utilities/modals)。

## 创建第一本书

点击 **New book**，输入 `Learning Vue with ABP`，选择种子作者、类型和出版日期，价格填写 `29.90`。保存后模态框关闭，表格重新加载。通过 **Edit** 打开这本书，修改价格后再次保存。刷新浏览器，值仍然存在，因为数据已经保存在后端。

<DocsImage src="/images/tutorials/book-store/book-editor.png" alt="使用可复用编辑器新建图书" :width="1440" :height="1000" />

也可以留空书名查看字段反馈，或修改一个值后点击取消，体验丢弃确认。这些都是同一个真实表单的行为，并非独立演示页面。

[← 图书列表](./book-list) · [下一章：删除与权限 →](./permissions)

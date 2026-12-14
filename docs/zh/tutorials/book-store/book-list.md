# 3. 显示图书列表

[上一章的请求](./api)总是返回第一本书。现在我们给图书页加上表格，让读者可以翻页、调整每页条数，也可以按书名、出版日期或价格排序。分页和排序都交给后端完成。

## 替换页面

将 `vue/src/pages/BooksPage.vue` 替换为下面的完整代码。保留 `BookService`，用 `useListService` 接管原先在 `onMounted` 中发起的请求。

::: details 展开 BooksPage.vue 完整代码
<<< ../../../examples/book-store/pages/BooksPageList.vue
:::

刷新 `/books`。你应该能再次看到第一本书，这次还会显示作者、类型、出版日期和价格。初始设置为每页一本，方便用少量示例数据试验翻页。

<DocsImage src="/images/tutorials/book-store/book-list.png" alt="带有可排序表头、页码和每页条数选择器的图书列表" :width="1440" :height="1000" />

## 连接查询状态与 API

在刚才的文件中找到下面几行。它们决定了表格何时加载数据。

```ts
const list = useListService({ maxResultCount: 1, sortKey: 'name', sortOrder: 'asc' });
watch([list.sortKey, list.sortOrder, list.maxResultCount], () => {
  list.page.value = 0;
});
const { items } = list.hookToQuery((query, signal) =>
  books.getList(query, { signal: AbortSignal.any([signal, lifetime.signal]) }),
);
```

`hookToQuery` 会自动发出第一次请求。翻页、调整每页条数或改变排序时，它会把新的查询参数传给 `books.getList`。上面的 `watch` 负责在排序或每页条数变化时回到第一页。

分页器的页码从 1 开始，`list.page` 从 0 开始。用 `list.page.value` 乘以 `list.maxResultCount.value` 就得到 `skipCount`。每页一本书时，翻到第 2 页就要跳过第一本。

## 定义列

查看 `columns` 中的列定义。每个 `AbpTableColumn<BookDto>` 默认按 `id` 读取同名字段，也可以用 `value` 函数指定显示内容。对于可排序的列，`id` 同时也是传给后端的排序字段。

- **Name**、**Publish date** 和 **Price** 分别对应后端的 `name`、`publishDate` 和 `price` 字段。
- **Author** 显示 `authorName`。后端取出当前页后才补上作者姓名，所以这一列不提供排序。
- **Type** 显示枚举值对应的文字。例如，`BookStore::Enum:BookType.7` 在英文界面中显示为 **Science fiction**。

`AbpDataTable` 只接收当前页的 `items`，通过 `record-key="id"` 识别每一行。`AbpPagination` 接收 `totalCount`，据此计算总页数。

## 检查分页与排序请求

打开 **Network（网络）** 面板，依次尝试下面的操作，观察 `GET /api/app/book` 的查询参数。

1. 翻到第 2 页。每页一本时，`skipCount` 应该是 `1`。
2. 点击一次 **Name** 列标题。表格回到第 1 页，排序参数变为 `sorting=name desc`。
3. 将每页条数改为 2。请求中出现 `maxResultCount=2`，表格最多显示两本书。

::: details 请求还没返回就翻页会怎样？
列表只采用最新请求的结果。`AbortSignal.any` 让新查询和组件卸载都能取消正在进行的请求。完整流程见[列表与分页](/zh/utilities/lists)。
:::

接下来[添加表单](./book-editor)，试着把自己录入的图书保存到数据库。

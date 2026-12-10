# 3. 实现图书列表

本章把空卡片变成调用真实 Books API 的表格，展示书名、作者、类型、出版日期和价格，并支持服务端排序与分页。

## 替换页面

将 `vue/src/pages/BooksPage.vue` 替换为以下完整文件：

<<< ../../../examples/book-store/pages/BooksPageList.vue

代码显式导入了组件与服务。生成应用也支持自动导入；教程显式写出依赖，方便你理解各部分来自哪里。

## 连接查询状态与 API

下面几行把列表状态连接到生成代理：

```ts
const list = useListService({ maxResultCount: 1, sortKey: 'name', sortOrder: 'asc' });
watch([list.sortKey, list.sortOrder, list.maxResultCount], () => {
  list.page.value = 0;
});
const { items } = list.hookToQuery((query, signal) =>
  books.getList(query, { signal: AbortSignal.any([signal, lifetime.signal]) }),
);
```

`hookToQuery` 会发起首次请求。页码、每页数量或排序改变后，它请求新结果，并保留最新一次响应。排序或每页数量变化时，watcher 将页码重置为第一页。离开页面时，生命周期控制器会取消请求。

教程特意设置每页一条，方便你不必创建几十本书也能看到分页效果。`page` 从零开始，查询将它转换为 `skipCount = page × maxResultCount`。返回的总数驱动分页控件，表格并不会把整个数据库加载到浏览器后再排序。

完整查询生命周期见[列表与分页](/zh/utilities/lists)。

## 定义列

一个 `AbpTableColumn<BookDto>` 描述一列。默认由 `id` 读取同名 DTO 字段，也可以用 `value` 提供显示内容。开启 `sortable` 后，这个 id 同时成为排序字段。

`name`、`publishDate` 和 `price` 都是可排序的后端属性。`authorName` 是后端获取一页图书后再补充的显示字段，因此本例不开启作者名排序。图书类型采用数值，`BookStore::Enum:BookType.7` 会解析为后端提供的科幻类别名称。

`record-key="id"` 为每行提供稳定标识。表格的 `data` 只接收当前页的 `items`；独立分页控件接收 `totalCount`，用来计算总页数。

## 运行结果

打开 `/books`，应能看到带作者名的种子图书。点击 **Name** 切换顺序，在页脚切换每页数量。浏览器 Network 中的 `GET /api/app/book` 会带上变化后的 `sorting`、`skipCount` 和 `maxResultCount`。

<DocsImage src="/images/tutorials/book-store/book-list.png" alt="支持分页与排序的图书列表" :width="1440" :height="1000" />

现在还没有写入操作。下一章会添加模态表单，让页面能够保存真实修改。

[← API 客户端](./api) · [下一章：新建与编辑图书 →](./book-editor)

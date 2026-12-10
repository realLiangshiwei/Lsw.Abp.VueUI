# 2. 理解 API 客户端

空页面已经准备好。在展示图书前，先从运行中的 ABP 后端生成 TypeScript 服务。

## 顺着图书数据理解后端

在 `aspnet-core/src` 中打开以下文件：

| 文件                                                                       | 职责                                                    |
| -------------------------------------------------------------------------- | ------------------------------------------------------- |
| `Acme.BookStore.Application.Contracts/Books/BookDto.cs`                    | 返回浏览器的图书数据，包含 `authorId` 与 `authorName`   |
| `Acme.BookStore.Application.Contracts/Books/CreateUpdateBookDto.cs`        | 新建和编辑时接收的五个字段                              |
| `Acme.BookStore.Application.Contracts/Books/IBookAppService.cs`            | 应用服务契约，包含继承自 `ICrudAppService` 的 CRUD 操作 |
| `Acme.BookStore.Application/Books/BookAppService.cs`                       | 读取图书和作者名、分页排序，以及写入操作                |
| `Acme.BookStore.Application.Contracts/Permissions/BookStorePermissions.cs` | 图书和作者的权限名称                                    |

ABP 会按约定将应用服务暴露为 HTTP 控制器。本例的列表端点是 `GET /api/app/book`，读取单本图书是 `GET /api/app/book/{id}`；POST 新建，PUT 更新，DELETE 在对应端点删除。Vue 侧不需要再写控制器或 fetch 包装。

列表返回 `items` 和 `totalCount`，接收 `skipCount`、`maxResultCount` 和 `sorting`。这个 API 没有文本筛选参数。每本书携带 `authorId`，`authorName` 则供界面显示。后面的编辑器将从现有 Authors API 获取选项。

## 生成应用代理

保持 API 宿主运行，在 `Acme.BookStore/vue` 执行：

```bash
pnpm abpv proxy add --module app --root-namespace Acme.BookStore --insecure
```

命令读取 `/api/abp/api-definition`，将应用客户端写入 `src/proxy`。`--root-namespace Acme.BookStore` 会去除目录的命名空间前缀，让后续导入更简短。`--insecure` 仅让本次 CLI 请求接受本地开发 HTTPS 证书。

生成结果中包含：

```text
src/proxy/
├── authors/
│   ├── author.service.ts
│   └── models.ts
├── books/
│   ├── book.service.ts
│   ├── book-type.enum.ts
│   ├── models.ts
│   └── index.ts
└── ...
```

打开 `books/book.service.ts`：`BookService` 是一个依赖注入 token，提供 `getList`、`get`、`create`、`update` 和 `delete`。它们通过 Core 的 `RestService` 发请求，因此沿用应用配置的 API 地址、身份认证与 HTTP 错误处理。生成的 DTO 描述真实后端契约，无需再手写一份接口。

## 理解第一页请求

下一章会在 Vue 的 setup 中使用下面的调用：

```ts
import { inject } from '@lsw-abpvue/core';
import { BookService } from '../proxy/books';

const books = inject(BookService);
const firstPage = await books.getList({
  skipCount: 0,
  maxResultCount: 2,
  sorting: 'name asc',
});
```

这里的 `inject` 来自 Core，解析的是 ABP 服务。`firstPage.items` 最多包含两本书，`firstPage.totalCount` 是符合条件的图书总数，并不是这两条数据的数量。页面会把分页和排序状态传进来，而不是写死这些值。

生成文件保持自动生成的状态。后端契约变化后，执行 `pnpm abpv proxy refresh --insecure`，再按新类型调整页面。[代理专题](/zh/guide/backend)说明了生成设置与元数据的完整机制。

[← 创建并运行](./setup) · [下一章：实现图书列表 →](./book-list)

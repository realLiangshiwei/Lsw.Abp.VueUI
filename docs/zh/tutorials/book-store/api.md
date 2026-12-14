# 2. 生成 API 代理

把[图书页](./setup)的占位文字换成第一本书的书名和图书总数。我们会从正在运行的 ABP 应用生成 TypeScript 客户端，在 Vue 中发出一次请求，拿到这两项数据。

## 生成应用代理

保持 API 宿主和 Vite 运行。另开一个终端，在 `Acme.BookStore/vue` 目录中运行项目自带的 CLI。

```bash
pnpm abpv proxy add --module app --root-namespace Acme.BookStore
```

CLI 读取 `/api/abp/api-definition`，为 `app` 模块生成代理。`--root-namespace` 会从生成的目录名中去掉共有的 `Acme.BookStore` 前缀，API 地址保持不变。

::: tip 本地 HTTPS 证书
如果 Node 不信任开发证书，请先核对宿主地址。仅在连接自己的本地开发宿主时，可以在命令末尾加上 `--insecure`，让本次 CLI 进程跳过证书校验。浏览器仍需单独信任证书。
:::

在 `vue/src/proxy` 目录中找到以下文件。

```text
authors/
├── author.service.ts
└── models.ts
books/
├── book.service.ts
├── book-type.enum.ts
├── models.ts
└── index.ts
```

打开 `books/book.service.ts`，找到 `getList` 方法。它通过 Core 的 `RestService` 发出请求，沿用应用配置的 API 地址、身份认证和 HTTP 错误处理。因为 `books/index.ts` 统一导出了服务和类型，页面可以直接从 `../proxy/books` 导入它们。

## 读取第一页 {#理解第一页请求}

将 `vue/src/pages/BooksPage.vue` 替换为下面的临时页面。在组件初始化时，用 Core 提供的 `inject` 获取 `BookService` 实例。等 Vue 挂载页面后，再调用 `getList` 读取图书。

```vue
<template>
  <AbpPage title="BookStore::Menu:Books">
    <div class="card">
      <div v-if="totalCount !== undefined" class="card-body">
        {{ firstName }} ({{ totalCount }})
      </div>
    </div>
  </AbpPage>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { inject } from '@lsw-abpvue/core';
import { AbpPage } from '@lsw-abpvue/components';
import { BookService } from '../proxy/books';

const books = inject(BookService);
const firstName = ref('');
const totalCount = ref<number>();

onMounted(async () => {
  const page = await books.getList({
    skipCount: 0,
    maxResultCount: 1,
    sorting: 'name asc',
  });
  firstName.value = page.items[0]?.name ?? '—';
  totalCount.value = page.totalCount;
});
</script>
```

打开浏览器开发者工具的 **Network（网络）** 面板，刷新 `/books`。选中 `GET /api/app/book` 请求，查看三个查询参数。

- `skipCount: 0` 表示从第一条记录开始读取。
- `maxResultCount: 1` 限定这次最多返回一本书。
- `sorting: 'name asc'` 让后端先按书名升序排列，再取出当前页的数据。

对照响应，卡片上的书名应该与 `items[0].name` 一致，括号里的数字应该等于 `totalCount`。使用示例数据时，`items` 里只有一本书，`totalCount` 则大于 1。

## 顺着图书数据理解后端（选读） {#顺着图书数据理解后端}

ABP 会按约定将应用服务公开为 HTTP 控制器。想看看 `getList` 对应哪段 C# 代码，可以在 `aspnet-core/src` 下打开这两个项目。它们的项目名都以 `Acme.BookStore.` 开头。

### Application.Contracts

先看 `Books` 目录中的三个文件。

- `IBookAppService.cs` 从 `ICrudAppService` 继承了列表、详情、新建、更新和删除操作。
- `BookDto.cs` 定义返回给页面的图书数据。列表用 `authorName` 显示作者姓名，编辑时用 `authorId` 选中这位作者。
- `CreateUpdateBookDto.cs` 定义保存时提交的五个字段。作者字段接收的是 ID，后面的表单会通过 `AuthorService` 获取可选作者。

在同一项目的 `Permissions` 目录中，打开 `BookStorePermissions.cs` 就能找到图书和作者的权限名称。

### Application

打开 `Books` 目录中的 `BookAppService.cs`。服务先对图书排序和分页，再补上作者姓名，也负责处理写入操作。对照 Swagger 的 **Book** 分组，可以看出代理方法和 HTTP 请求的对应关系。

- `getList(query)` 和 `create(input)` 分别向 `/api/app/book` 发送 GET 和 POST 请求。
- `get(id)`、`update(id, input)` 和 `delete(id)` 分别向 `/api/app/book/{id}` 发送 GET、PUT 和 DELETE 请求。

::: tip 后端接口变化时
启动更新后的后端，在 Vue 项目中运行 `pnpm abpv proxy refresh`。把手写代码放在 `src/proxy` 之外，以免重新生成时被覆盖。更多用法见 [API 代理](/zh/guide/backend)。
:::

接下来[加入表格和分页器](./book-list)，让读者可以翻页浏览其他图书。

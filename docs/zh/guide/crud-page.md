# 页面生成

`abpv generate` 根据后端实体创建 Vue CRUD 页面，列、表单和请求方法保存在一个可编辑文件中。[BookStore 教程](/zh/tutorials/)会逐步编写同类页面。

## 生成页面

示例要求后端的 `app` 模块已有 `Book` CRUD API，可使用 BookStore 教程中的后端。保持后端运行，在前端目录执行；本地开发证书未被 Node 信任时，为下面的命令添加 `--insecure`：

```bash
pnpm abpv proxy add --module app
pnpm abpv generate Book --dry-run
pnpm abpv generate Book
```

先生成 API 代理。全部生成选项见 [CLI 手册](/zh/cli/#generate)。

```text
src/pages/BooksPage.vue    table, editor and CRUD methods
src/routes.ts             route and menu entry
src/proxy/                generated API clients and DTOs
```

## 生成器读取什么

| 元数据 | 页面内容 |
| --- | --- |
| 分页 GET 结果 | 记录类型、表格与分页 |
| 按 id 获取的 GET | 编辑前读取记录 |
| POST / PUT 请求体 | 创建、编辑字段与请求体 |
| DTO 属性和注解 | 控件与验证器 |
| 权限 | 路由与操作检查 |

日期使用日期控件，枚举使用选择器，布尔使用复选框。关联选择和未支持的复杂字段在页面中补充。生成导入遵循代理中记录的选项。

## 修改页面

修改 `columns` 添加或重排列，用 `#cell-{id}` 定制单元格。为表单添加控件和验证器，再调整 `save` 以匹配请求 DTO。应用页面直接使用 Vue 代码，模块贡献者见[定制](/zh/concepts/extensions)。

页面用 `useListService` 管理查询，`useAbpForm` 管理值与错误，`AbpModal` 管理编辑。`createBook` 重置编辑器，`editBook` 读取详情，`save` 成功后关闭，`deleteBook` 确认后删除并刷新。相关 API 见[列表](/zh/utilities/lists)、[表单](/zh/utilities/forms)、[模态表单](/zh/utilities/modals)。

## 重新生成

```bash
pnpm abpv proxy refresh --dry-run
pnpm abpv proxy refresh
pnpm abpv generate Book --force
```

`proxy refresh` 更新 API 客户端。**`generate --force` 会替换整个页面，包括你的修改。** 使用前提交已有改动；API 变化后，也可以直接调整已维护的页面。

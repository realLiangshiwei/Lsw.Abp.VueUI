# API 代理与远程服务

生成代理为 ABP 应用服务提供请求方法、DTO、枚举和受支持元数据，使用 RestService，让页面通过类型化方法调用端点。

## 内置模块客户端与应用代理

模块包已经通过 /proxy 发布服务和 DTO，安装内置模块后直接使用：

```ts
import { inject } from '@lsw-abpvue/core';
import { IdentityUserService } from '@lsw-abpvue/identity/proxy';

const users = inject(IdentityUserService);
const readUsers = (signal: AbortSignal) => users.getList({
  skipCount: 0,
  maxResultCount: 10,
}, { signal });
```

应用自己的服务放在生成的 src/proxy。只有明确接管内置契约时才另外生成副本，重复客户端或随意移动文件会使刷新和导入身份更难维护。

## 元数据与生成输入

CLI 读取 /api/abp/api-definition，发现模块、控制器、HTTP 方法、路由和类型，应用配置补充支持的对象扩展及授予策略信息。后端需要运行、暴露目标服务，并允许当前调用者读取受保护元数据。

```bash
pnpm abpv proxy add --module app --root-namespace BookStore
pnpm abpv proxy refresh
```

从前端项目运行，BookStore 是示例根命名空间，应使用自己后端真实返回的命名空间。--insecure 只用于明确不受信任的本机开发证书。全部命令选项和离线输入见[CLI 手册](/zh/cli/)。

## 生成结构与记录的选项

Books 命名空间可生成 books/book.service.ts、models.ts、图书类型枚举/选项、验证器及桶导出。generate-proxy.json 记录模块、源选项和生成路径，让刷新/移除能够重现或清理所属文件。

移除根命名空间只改变目录，不改变端点 URL。服务和类型名受元数据与冲突消歧影响，应检查真实桶导出，不按控制器名猜。审阅 API 变化时一起保留生成记录和源文件，手写辅助、界面标签与自定义验证器放在生成目录外。

CLI 获取元数据时，后端 URL 按显式 `--url`、已有代理记录的 `source.url`、项目推断（运行时 JSON 后再读取受支持的 VITE env 文件）的优先级选择。已经记录源 URL 时，只改运行时 JSON 不会改变 refresh 的目标。切换生成后端时显式指定 URL，并审查更新后的记录。代理运行时请求仍通过 EnvironmentService 选择 API，生成输入和部署请求目的地分别决定。

## 服务、请求选项与 API 名称

在 setup/工厂中获取服务，再在事件中复用。方法返回 Promise，最后一个可选请求配置可传取消、显式头、API 名称覆盖和报告策略。远程服务名选择 environment.apis，与 TypeScript 命名空间独立。

生成方法保留路径、查询、正文差异，并编码路由参数。不要先编码参数，再交给已经编码的代理。独立后端通过具名 API 配置，不手改生成方法 URL。结果、二进制和错误见[HTTP](/zh/core/http)。

## DTO、枚举与验证元数据

DTO 保留可选与可空传输语义，枚举数字传给 API，选项标签使用后端本地化 key。受支持注解的校验器单独生成，供表单与应用规则组合。

需要时显式组合继承校验映射。可用对象扩展与权限元数据取决于取得的应用配置，生成报告会记录不完整或匿名输入导致的省略。

## 完整类型化表单

<<< ../../examples/ProxyBookForm.vue

示例使用已有 BookStore 契约，包含 name、type、publishDate、price。应用中将导入指向生成代理，并保留实际必填字段，例如 Authors、Books 模板的 authorId。

表单组合生成校验器与价格上限，发送枚举数字，在构造 DTO 前收窄必填可空控件。保存失败保留值与服务端错误。

## 演进与刷新契约

修改并运行后端，按记录输入刷新代理，再审查生成差异、更新消费者。手写辅助代码放在生成目录之外。

页面生成是独立操作，force 会替换整页，包括自定义修改；代理刷新更新记录的代理文件。参阅[生成](/zh/cli/#generate)和[兼容性](/zh/release/compatibility)。

## 离线生成

保存的 API-definition 与 application-configuration 响应可作为可复现离线输入。保持后端版本一致，并包含输出需要的已授权元数据；生成报告说明不可用的权限、校验元数据。

离线输入参数见 [CLI 手册](/zh/cli/)，元数据和请求失败见[故障排查](/zh/guide/troubleshooting)。

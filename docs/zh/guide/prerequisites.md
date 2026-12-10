# 环境要求

ABP Vue 应用由 Vue SPA、ABP API 与认证服务组成，后两者可以在同一宿主中。开发时还需要后端所选数据库及基础设施。先准备后端环境，再诊断前端故障。

## 前端工具

生成的 Vite 8 前端要求 Node `^20.19.0 || >=22.12.0`，即 Node 20 系列的 20.19 及以上，或 Node 22.12 及以上。CLI 可执行程序本身支持 Node 20 或更高版本。包管理器使用 pnpm、npm 或 yarn；本文档命令使用 pnpm，一个应用应保持使用同一包管理器及其锁文件。

```bash
node --version
pnpm --version
npm install -g @lsw-abpvue/cli
abpv --help
```

生成前端使用 Vue 3 与 Vue Router 4，消费应用通常沿用清单中的版本。开发本仓库时，使用锁定的 TypeScript **6.0.3** 与 vue-tsc **3.3.9**，不要直接安装最新 TypeScript；本工具链不支持 TypeScript 7。

全局 CLI 便于创建，项目内的 `pnpm abpv` 则使后续维护与已安装包保持一致。使用已发布预发布版本时，明确选择其版本或标签，并将运行时包保持在同一发布版本。见[兼容性](/zh/release/compatibility)。

## 后端工具与服务

安装目标 ABP 解决方案要求的 .NET SDK 与官方 ABP CLI。未安装官方工具时，可以使用：

```bash
dotnet --info
dotnet tool install -g Volo.Abp.Studio.Cli
abp --version
```

已有安装请使用官方升级流程。机器可能有多套 SDK，要确认当前 `dotnet` 能运行工具并构建解决方案；只有预发布 SDK 的安装可能无法满足工具的运行时要求。

提供生成时选定的数据库服务。Docker 不是必需的，也可以使用已有兼容服务。只有后端配置实际使用时，才需要独立认证服务、Redis、SMTP 等设施。商业后端的生成与模块安装要求相应官方工具访问与授权，安装 Vue UI 不改变这些要求。

## 证书与浏览器访问

标准本地 HTTPS 后端可以运行：

```bash
dotnet dev-certs https --trust
```

先直接打开 API 与认证服务地址，解决证书错误。CLI 命令的 `--insecure` 只影响它自己的元数据请求，不能使浏览器信任证书，也不应带到生产环境。

创建之前确定前端端口。CORS 允许的来源、运行时前端基址和 OpenIddict 精确回调 URL 要一致。4200 和 5173 是不同来源。子路径部署时，来源仍不包含路径，而回调 URL 包含路径。

## 选择入口

| 当前条件 | 从这里开始 |
| --- | --- |
| 尚无解决方案 | [创建解决方案](/zh/guide/new-solution)。 |
| 有 ABP 后端，无论是否有其他 UI | [接入已有解决方案](/zh/guide/existing-solution)。 |
| 有运行中的远程后端，没有本地后端源码 | 使用 `new --no-backend --backend URL`，再手工同步客户端、CORS 与本地化。 |
| 想逐步迁移 Angular UI | [Angular 迁移](/zh/guide/angular-migration)。 |

继续前确认包管理器可运行、后端 SDK 可用、数据库可达、选定地址未被占用。模块管理不要求 Books 示例，它用于 [BookStore 教程](/zh/tutorials/)。

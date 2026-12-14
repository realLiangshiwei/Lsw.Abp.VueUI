---
next: false
---

# 环境要求

## 前端工具

- 生成的项目使用 Vite 8，要求 **Node.js** 20.x 中的 20.19 及以上版本，或 22.12 及以上版本。
- 示例使用 **pnpm**，也支持 npm 和 Yarn。已有项目请沿用原来的包管理器和锁文件。
- 用全局安装的 **Vue UI CLI**（`abpv`）创建项目。进入前端目录后，用 `pnpm abpv` 调用项目安装的版本。

检查版本并安装 Vue UI CLI。

```bash
node --version
pnpm --version
npm install -g @lsw-abpvue/cli
abpv --help
```

帮助中应列出 `new` 和 `switch-ui`。使用预发布版本时，请核对 [CLI 与运行时包的版本](/zh/release/compatibility)。

## 后端工具与服务

只[连接远程后端](./existing-solution#remote-backend)时，向后端团队获取 API 地址、认证地址和浏览器客户端配置即可。

在本机创建或运行后端时，请准备以下工具和服务。

- 与后端项目匹配的 **.NET SDK**。
- **ABP 官方 CLI**（`abp`），用于生成后端和安装静态资源。未安装时运行 `dotnet tool install -g Volo.Abp.Studio.Cli`。
- 后端使用的**数据库**及其他服务。[新建项目示例](./new-solution)使用本地 MongoDB。

```bash
dotnet --info
abp --version
```

## 证书与浏览器访问

本地后端使用 ASP.NET Core 开发证书时，运行以下命令信任证书。

```bash
dotnet dev-certs https --trust
```

- 在浏览器中打开 API 和认证服务地址，确认没有证书错误。`--insecure` 只影响 CLI 的元数据请求，仅限本地开发。
- 为前端选一个空闲端口。CORS 需允许实际来源（协议、主机和端口），例如 `http://localhost:4200`。OpenIddict 需登记完整的登录和退出回调 URL，包括部署子路径。

## 选择入口

[创建解决方案](./new-solution) · [接入已有解决方案](./existing-solution) · [从 Angular 迁移](./angular-migration) · [BookStore 教程](/zh/tutorials/)

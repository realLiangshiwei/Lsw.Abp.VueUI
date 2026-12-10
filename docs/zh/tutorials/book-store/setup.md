# 1. 创建并运行项目

本章会运行 `Acme.BookStore`、完成登录，并把已生成的图书页替换为空页面。后面的章节将从这里逐步搭建页面。

## 创建项目 {#create-project}

安装本项目的 CLI，已安装可以跳过：

```bash
npm install -g @lsw-abpvue/cli
```

创建后端还需要 .NET SDK 与官方 `abp` CLI，前端使用 Node 和 pnpm。在新的工作目录创建本课程项目：

```bash
abpv new Acme.BookStore -uost -d mongodb --sample-crud
```

`-uost` 选择 ABP 开源模板，`-d mongodb` 指定 MongoDB。`--sample-crud` 让官方 ABP CLI 添加教学后端，并生成一个起始 Vue 图书页。本系列使用这套后端 API，稍后会替换生成的前端页面。如需安装工具或检查版本，可参考[环境要求](/zh/guide/prerequisites)。

项目包含两个工作目录：

```text
Acme.BookStore/
├── aspnet-core/   # ABP backend and database migrator
└── vue/           # Vue application with Basic Theme
```

此时新后端还没有启动。命令提示没有生成应用代理是正常的，下一章会专门生成它。

## 初始化 MongoDB 与后端

本系列使用本机 27017 端口上的 MongoDB。没有现成服务时，可以启动容器：

```bash
docker run -d --name bookstore-db -p 27017:27017 mongo:8
```

从创建项目时所在的目录进入后端，安装后端静态资源并初始化数据库：

```bash
cd Acme.BookStore/aspnet-core
abp install-libs
cd src/Acme.BookStore.DbMigrator
dotnet run
```

等待迁移程序执行结束。它会创建示例图书、开发管理员和 OAuth 客户端配置。请在迁移项目自己的目录中运行，以便读取 appsettings。

然后在同一个终端启动 API 宿主：

```bash
cd ../Acme.BookStore.HttpApi.Host
dotnet run
```

保持进程运行，在宿主输出的 HTTPS 地址后添加 `/swagger` 并打开，应能看到 `Book` 端点。沿用生成的 HTTPS 端口，前端配置已经指向它。

## 启动 Vue 并登录

打开第二个终端，进入 `Acme.BookStore/vue`：

```bash
pnpm install
pnpm dev
```

打开 Vite 输出的地址，通常为 `http://localhost:4200`。点击 **Login**，在 ABP 认证页面使用 `admin` / `1q2w3E*` 登录，浏览器随后返回 Vue。生成项目采用带 PKCE 的授权码流程，登录页由后端提供。

从侧边栏打开 **Books**。能看到示例图书，说明后端、登录和应用配置已经连通。接下来开始替换这个完整的起始页面。

## 从空页面开始

将 `vue/src/pages/BooksPage.vue` 的**全部内容**替换为：

<<< ../../../examples/book-store/pages/BooksPageStart.vue

保留 `src/routes.ts` 中的 `/books` 路由，它已经加载这个文件。刷新 `/books` 后，应只看到页面标题和一个空卡片，原有的表格与模态框都已移除。

<DocsImage src="/images/tutorials/book-store/setup.png" alt="起始图书页" :width="1440" :height="1000" />

后续章节继续使用这两个终端。下次开发时重新启动 MongoDB 服务、API 宿主与 `pnpm dev` 即可，不必每次都重新初始化数据库。首次登录遇到问题时，可以按[启动问题排查](/zh/guide/troubleshooting)定位失败的请求。

[← 教程概览](../) · [下一章：理解 API 客户端 →](./api)

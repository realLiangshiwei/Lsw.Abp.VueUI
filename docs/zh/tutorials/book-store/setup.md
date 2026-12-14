# 1. 创建并运行项目

[BookStore 教程](../)的第一步是运行示例并登录，确认浏览器能显示图书。这一步可以同时验证数据库、API 和登录流程。接下来保留后端，从空页面开始编写自己的图书页。

## 创建项目 {#create-project}

请先准备好 .NET SDK、官方 `abp` CLI、Node.js 和 pnpm。[环境要求](/zh/guide/prerequisites)还介绍了如何信任本地 HTTPS 证书。

如果还没有安装 Vue UI 的命令行工具，先运行以下命令。

```bash
npm install -g @lsw-abpvue/cli
```

进入平时存放项目的目录，创建一个新的解决方案。

```bash
abpv new Acme.BookStore -uost -d mongodb --sample-crud
```

- `-uost` 选择 ABP 开源模板。
- `-d mongodb` 指定 MongoDB 数据库。
- `--sample-crud` 在后端加入图书与作者示例，同时生成一个可运行的 Vue 图书页。

用编辑器打开 `Acme.BookStore`。其中 `aspnet-core` 目录包含后端和数据库迁移程序，`vue` 目录包含前端应用。

::: tip 提示
此时 API 宿主还没启动，CLI 可能提示未能生成应用代理。生成的示例页可以直接读取图书，暂时不需要这个代理。
:::

## 初始化数据库

本教程使用本机 `27017` 端口上的 MongoDB。如果没有现成的服务，可以启动一个仅绑定本机地址的容器。

```bash
docker run -d --name bookstore-db -p 127.0.0.1:27017:27017 mongo:8
```

先确认迁移程序的连接字符串指向本教程使用的数据库。在刚才创建项目的终端中，安装后端静态资源并运行迁移程序。

```bash
cd Acme.BookStore/aspnet-core
abp install-libs
cd src/Acme.BookStore.DbMigrator
dotnet run
```

请在迁移项目自己的目录中运行，以便程序读取配置。等待程序创建示例数据、开发管理员和 OAuth 客户端并退出。

## 启动 API 宿主

在同一个终端中启动宿主，并保持它运行。

```bash
cd ../Acme.BookStore.HttpApi.Host
dotnet run
```

在宿主输出的 HTTPS 地址后加上 `/swagger`，用浏览器打开。在 **Book** 分组里找到 `GET /api/app/book`。前端已经配置好这个宿主的地址，请保留生成的端口号。

## 启动 Vue 并登录

打开第二个终端，进入 `Acme.BookStore/vue` 目录。

```bash
pnpm install
pnpm dev
```

1. 打开 Vite 输出的地址，通常是 `http://localhost:4200`。
2. 点击 **Login**，在 ABP 登录页输入本地开发账号 `admin` 和密码 `1q2w3E*`。
3. 返回 Vue 应用后，在语言菜单中选择 **English**，再从侧边栏打开 **Books**，确认表格中有示例图书。

如果登录失败或表格没有加载，请先按[启动问题排查](/zh/guide/troubleshooting)定位原因，再替换页面。

## 从空页面开始

将 `vue/src/pages/BooksPage.vue` 的全部内容替换为下面的组件。保留 `vue/src/routes.ts` 中现有的 `/books` 路由。

<<< ../../../examples/book-store/pages/BooksPageStart.vue

刷新 `/books`。现在页面上应该只有图书标题和一张带占位文字的卡片。表格已经移除，图书数据仍然保存在 MongoDB 中。

<DocsImage src="/images/tutorials/book-store/setup.png" alt="图书页上的标题和为表格预留的卡片" :width="1440" :height="1000" />

请保持 API 宿主和 Vite 运行，接下来要[生成 API 代理](./api)。下次回来时，重新启动 MongoDB、宿主和 Vite 即可，已有的示例数据可以继续使用。

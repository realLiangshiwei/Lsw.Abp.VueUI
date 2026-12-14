---
prev:
  text: 环境要求
  link: /zh/guide/prerequisites
next:
  text: 项目结构
  link: /zh/development/structure
---

# 创建解决方案

在空目录中创建 `Acme.MyApp`，然后登录 Vue 应用并打开用户列表。示例使用 MongoDB，API 和认证服务运行在同一个宿主中。

已有 ABP 后端？请转到[接入已有解决方案](./existing-solution)。

## 创建项目 {#create-project}

先检查[环境要求](./prerequisites)。如果还没安装 Vue UI CLI，运行以下命令。

```bash
npm install -g @lsw-abpvue/cli
```

创建项目时，用 `-uost` 选择开源模板，用 `-d mongodb` 指定 MongoDB。

```bash
abpv new Acme.MyApp -uost -d mongodb
```

CLI 在 `aspnet-core/` 下生成后端，在 `vue/` 下生成前端。后端尚未启动时，CLI 可能提示已跳过应用代理生成。

```text
Acme.MyApp/
├── aspnet-core/
│   └── src/
└── vue/
    ├── public/dynamic-env.json
    ├── src/main.ts
    └── src/routes.ts
```

::: details 如何选择其他模板、端口或模块？
省略 `-uost` 时，官方 CLI 根据登录和订阅状态选择后端模板。Vue UI CLI 根据后端实际引用的应用和 HTTP 包[选择模块](/zh/cli/#module-selection)。

前端默认使用 4200 端口，可用 `--port` 修改。添加 `--sample-crud` 还会生成图书接口和起始页面。详见 [CLI 手册](/zh/cli/#new)。
:::

## 初始化并启动后端 {#start-backend}

确认本机 MongoDB 正在监听 27017 端口，且后端连接字符串指向预期的开发数据库。如果还没有 MongoDB 实例，可用 Docker 创建一个。

```bash
docker run -d --name myapp-db -p 127.0.0.1:27017:27017 mongo:8
```

### 安装静态资源并初始化数据库

在创建项目的**第一个终端**中继续操作。进入 DbMigrator 项目目录后再运行它，确保它能读取正确的 `appsettings.json`。

```bash
cd Acme.MyApp/aspnet-core
abp install-libs
cd src/Acme.MyApp.DbMigrator
dotnet run
```

`abp install-libs` 安装登录页等后端页面所需的静态资源。等 DbMigrator 初始化数据、开发账号和 OpenIddict 客户端并正常退出后，再启动 API。

### 运行 API 宿主

在同一个终端执行以下命令，保持宿主运行。

```bash
cd ../Acme.MyApp.HttpApi.Host
dotnet run
```

打开终端输出的 HTTPS 地址，追加 `/swagger`。看到 API 列表后再启动 Vue。下次启动可复用数据库，已停止的示例容器用 `docker start myapp-db` 恢复。

## 启动 Vue 并登录

在**第二个终端**中进入 `Acme.MyApp/vue`。创建时 CLI 默认安装前端依赖，若跳过或安装失败，请先执行 `pnpm install`。

```bash
pnpm abpv doctor
pnpm dev
```

1. 打开 Vite 输出的地址，点击 **Login**，浏览器会跳转到认证服务。
2. 使用后端初始化的本地开发账号登录。默认用户名通常为 `admin`，密码为 `1q2w3E*`。部署时请更改默认凭据。
3. 返回 Vue 应用后，打开 **Administration → Identity management → Users**（`/identity/users`）。确认列表能加载，刷新页面后仍保持登录状态。

<DocsImage src="/images/modules/identity-users.png" alt="登录后打开的身份管理用户列表" :width="1440" :height="1000" />

退出登录，确认可以返回公开页面。如果登录失败，先从浏览器中[第一个失败的请求](./troubleshooting)查起。

## 项目配置 {#已完成哪些配置}

- `vue/public/dynamic-env.json` 记录前端、API 和认证服务地址。使用独立认证服务时，需单独启动它，并分别设置 API 地址和 issuer。
- `vue/src/main.ts` 注册 Core、路由、OAuth、主题和选中的模块。`vue/src/routes.ts` 定义路由。
- CLI 更新后端的客户端地址、CORS 和重定向配置。DbMigrator 把客户端配置写入数据库。

## 继续开发

在 `Acme.MyApp` 中，先熟悉[项目结构](/zh/development/structure)，再按需调整[运行时配置](./configuration)或接入[应用模块](/zh/modules/)。

要练习开发完整的业务页面，可以跟着 [BookStore 教程](/zh/tutorials/)另建 `Acme.BookStore`。教程使用该项目的图书和作者接口。

# 创建解决方案

本篇使用 MongoDB 和单宿主，创建 ABP 后端与 Vue 前端，初始化数据库并完成登录。

## 创建项目 {#create-project}

安装本项目的 CLI，已安装可以跳过：

```bash
npm install -g @lsw-abpvue/cli
```

创建后端还需要 .NET SDK 与官方 `abp` CLI，前端使用 Node 和 pnpm。创建 ABP 后端，同时生成 Vue 前端：

```bash
abpv new Acme.MyApp -d mongodb
```

`-d mongodb` 选择 MongoDB。如需安装工具或检查版本，可参考[环境要求](./prerequisites)。

生成的项目结构如下：

```text
Acme.MyApp/
├── aspnet-core/
│   ├── src/
│   └── test/
└── vue/
    ├── public/dynamic-env.json
    ├── src/main.ts
    └── src/routes.ts
```

官方 `abp` CLI 根据当前登录与订阅状态选择后端模板，Vue 根据生成后端的实际 Application / HTTP 引用选择模块 UI。[模块选择](/zh/cli/#module-selection)说明 PRO 替代关系与显式模块列表。

默认应用包含欢迎页与选定模块页面。`--sample-crud` 额外提供 Books 教学后端与页面，管理用户和设置不需要它。`--port` 在生成时确定前端地址，其他项目结构见 [CLI 手册](/zh/cli/#new)。

## 初始化并启动后端 {#start-backend}

示例要求 27017 端口上的 MongoDB。可以使用已有服务，也可以仅创建一次容器：

```bash
docker run -d --name myapp-db -p 27017:27017 mongo:8
```

初始化前核对后端连接字符串，再从解决方案目录运行：

```bash
cd Acme.MyApp/aspnet-core
abp install-libs
cd src/Acme.MyApp.DbMigrator
dotnet run
cd ../Acme.MyApp.HttpApi.Host
dotnet run
```

`abp install-libs` 安装后端 Web 静态资源；即使 Vue 自己提供 UI，后端缺失资源仍可能报错。DbMigrator 必须在**其项目目录内**运行，以读取正确 appsettings，初始化结构、数据与登录使用的 OpenIddict 客户端。以后启动时复用数据库；采用示例容器时执行 `docker start myapp-db`。

阅读宿主输出的监听地址，打开 Swagger 确认就绪。独立认证服务解决方案还需要启动认证服务。前端 API URL 与 issuer 可以不同，保留生成配置中的各自地址。

## 启动 Vue 并登录

在第二个终端，从解决方案根目录运行：

```bash
cd vue
pnpm install
pnpm abpv doctor
pnpm dev
```

打开 Vite 输出的地址。选择 Login，默认授权码流程会打开认证服务并返回 Vue。使用后端初始化的开发账号，通常为 `admin` / `1q2w3E*`，除非后端做过修改。部署应用不要使用开发凭据。

确认当前用户已显示，打开有权访问的模块页。刷新后会话与配置应恢复，再退出一次，确认匿名页面可用。

## 已完成哪些配置

模板写入运行时地址，注册 Core、路由、OAuth、主题与选定模块配置，并同步后端客户端 URL、CORS、重定向设置；DbMigrator 使初始化客户端记录生效。仅选中 Chat / File / CMS 时，才加入对应补充本地化资源。

纯前端项目使用 `new --no-backend --backend URL`，文件直接输出到指定目标，后端配置与本地化需要手工集成。远程运行的后端也需要配置浏览器客户端与允许来源。

## 继续开发

阅读[项目结构](/zh/development/structure)与[配置](./configuration)，理解生成文件。[BookStore 教程](/zh/tutorials/)会在另一个目录独立创建图书应用并逐步实现业务页；也可以阅读对应[模块文档](/zh/modules/)配置当前应用的内置模块。首次登录失败时，按[问题排查](./troubleshooting)检查浏览器第一个失败请求，再决定修改哪项设置，避免同时改动多处。

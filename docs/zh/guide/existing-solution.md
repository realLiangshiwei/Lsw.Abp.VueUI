---
prev:
  text: 环境要求
  link: /zh/guide/prerequisites
next:
  text: API 代理与远程服务
  link: /zh/guide/backend
---

# 接入已有解决方案

有 ABP 后端源码时，用 `abpv switch-ui` 添加 Vue 前端。下面保留原前端，让 Vue 使用 5173 端口。只有 API 地址时，请直接[连接远程后端](#remote-backend)。

## 预览变更 {#检查转换内容}

安装 [Vue UI CLI](./prerequisites) 后，在解决方案根目录运行以下命令。`--dry-run` 只预览，不写入文件。

```bash
abpv switch-ui --mode keep --port 5173 --dry-run
```

核对目标目录、模块列表和后端配置差异，确认 5173 端口可用。

::: warning 先保存现有工作
`keep` 保留 `angular/` 和 `react/`，默认的 `replace` 会将它们改名备份。**两种模式都会备份已有的目标 Vue 目录并重新生成前端。** Git 工作区有未提交的改动时，CLI 默认拒绝写入。仅在已保存改动后考虑使用 `--force`。
:::

确认预览结果后，去掉 `--dry-run` 执行。

```bash
abpv switch-ui --mode keep --port 5173
```

## 项目目录 {#理解目录发现}

以 Angular 项目为例，新的 `vue/` 目录与 `angular/` 同级。

```text
Acme.MyApp/
├── aspnet-core/
├── angular/
└── vue/
```

CLI 根据后端的包引用[选择模块 UI](/zh/cli/#module-selection)。原有业务页面需要自行迁移，缺少的后端模块也需另行安装。

目录结构不同时，可用 `--solution` 指定解决方案根目录或后端目录，用 `--dir` 指定根目录下的前端子目录。详见 [switch-ui](/zh/cli/#switch-ui)。

## 更新后端配置 {#同步后端与客户端数据库}

**使用 `keep` 时，CLI 仍会修改后端配置。** 它会先备份 JSON 文件，再更新 CORS 来源、OpenIddict 客户端的 `RootUrl`、已有的重定向白名单和 `AngularUrl`，并保留注释。

1. 两套前端并行运行时，确认两个来源和各自的登录、退出回调 URL 都已登记。
2. 在后端 DbMigrator 项目目录中执行 `dotnet run`，核对数据库中 OpenIddict 客户端的实际配置。
3. 重启 API 和单独部署的认证服务，确认它们的地址与 `vue/public/dynamic-env.json` 一致。

如果使用了 `--skip-backend-config`，请手动配置这些地址，并按需合并[模块本地化资源](/zh/modules/manual-integration#module-localization)。

## 启动并验证 Vue

进入前端目录（默认为 `vue/`）。如果跳过了依赖安装或安装失败，先执行 `pnpm install`。

```bash
pnpm abpv doctor
pnpm dev
```

1. 打开 Vite 输出的地址，用已有账号登录。
2. 如果已启用身份管理且账号拥有 `AbpIdentity.Users` 权限，打开 **Users**（`/identity/users`），确认能看到原后端的用户。否则，打开一个有权访问的模块核对数据。
3. 刷新页面，打开个人资料并退出登录。若保留了原前端，也验证它的登录和退出。遇到问题时，先[检查请求和回调地址](./troubleshooting)。

## 连接远程后端 {#remote-backend}

没有后端源码时，用 [Vue UI CLI](./prerequisites) 单独生成前端。请将示例 URL 换成实际 API 地址。CLI 无法读取远程项目的包引用，需要调整默认模块时，请在生成前[指定模块列表](/zh/cli/#module-selection)。

```bash
abpv new Acme.Frontend --no-backend --backend https://api.example.com
```

前端文件直接位于 `Acme.Frontend/`。

1. 在 `public/dynamic-env.json` 核对 API 地址、issuer、客户端 ID、scope 和回调地址。若认证服务单独部署，还要在 `.env.development` 中设置开发代理的 `VITE_AUTH_URL`。详见[运行时配置](./configuration)。
2. 与后端团队确认浏览器客户端、允许的来源和回调 URL，按需合并[模块本地化资源](/zh/modules/manual-integration#module-localization)。
3. 在 `Acme.Frontend/` 中执行 `pnpm dev`，按上面的步骤[验证登录](#启动并验证-vue)。

`pnpm abpv doctor` 仍会检查本机的 .NET 和官方 ABP CLI。只连接远程后端时，可忽略这两项工具缺失的提示。

## 后续操作 {#继续或撤销集成}

接入成功后，可以[生成应用代理](./backend)，再[添加路由和菜单](/zh/concepts/routes-and-menu)。保留了 Angular 时，可以[逐页迁移](./angular-migration)。

::: details 如何恢复原前端？
如果接入中断，CLI 会尝试回滚本次文件改动。请按报错阶段检查文件变化，必要时从备份恢复目录和配置。依赖安装和数据库初始化需单独处理，并核对是否要恢复原有的客户端记录。
:::

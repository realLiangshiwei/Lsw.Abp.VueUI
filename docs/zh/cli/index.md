# CLI

`@lsw-abpvue/cli` 提供 `abpv` 和 `abpvue` 两个等价命令。首次使用可跟着[创建解决方案](/zh/guide/new-solution)或[接入已有解决方案](/zh/guide/existing-solution)完成配置和登录。

| 任务 | 命令或说明 |
| --- | --- |
| 安装 CLI 并检查环境 | [安装与版本](#installation) |
| 创建解决方案或单独生成前端 | [new](#new) |
| 给已有后端添加 Vue | [switch-ui](#switch-ui) |
| 选择模块界面与本地化资源 | [模块选择](#module-selection) |
| 生成或刷新 API 客户端 | [proxy](#proxy) |
| 生成增删改查页面 | [generate](#generate) |
| 将已安装包的源码复制到应用 | [add-package / eject](#add-package) |
| 创建可复用的模块包 | [create-lib](#create-lib) |
| 诊断前后端集成问题 | [doctor](#doctor) |
| 更新前端包 | [update](#update) |
| 查找配置文件与自动化检查 | [配置与 CI](#configuration) |

## 安装与版本选择 {#installation}

CLI 需要 Node 20.12 或更高版本。若要同时运行生成的 Vite 8 前端，请使用 Node `^20.19.0 || >=22.12.0`。

```bash
npm install -g @lsw-abpvue/cli
abpv --help
```

临时使用可以跳过全局安装，直接运行 `npx`。

```bash
npx @lsw-abpvue/cli --help
```

`abpv new` 调用 **ABP 官方 CLI**（`abp`）创建后端。请先安装对应的 .NET SDK 和 ABP CLI，详见[环境要求](/zh/guide/prerequisites)。

生成的前端已包含 CLI。在前端目录中，可将下文的 `abpv` 换成 `pnpm abpv`，使生成代码与项目依赖的版本保持一致。

```bash
cd vue
pnpm abpv --help
pnpm abpv proxy --help
```

## new {#new}

`abpv new <name> [options]`

在项目的上级目录运行。下例创建使用 MongoDB 的解决方案，后端和前端分别位于 `Acme.BookStore/aspnet-core/` 和 `Acme.BookStore/vue/`。CLI 会检查目标目录，避免覆盖已有项目。

```bash
abpv new Acme.BookStore -d mongodb
```

生成后，[安装后端静态资源、运行 DbMigrator 并启动服务](/zh/guide/new-solution#start-backend)，完成数据库初始化。

也可从以下创建方式中任选一种。要包含 Books API 和图书管理示例页面，请在新目录中运行以下命令。

```bash
abpv new Acme.BookStore --sample-crud
```

指定输出目录和前端端口。

```bash
abpv new Acme.BookStore -o ./projects/bookstore --port 5173
```

已有远程后端时，可将前端直接生成到 `Acme.Frontend/`。请在后端配置浏览器客户端、允许的来源和回调地址。

```bash
abpv new Acme.Frontend --no-backend --backend https://localhost:44305
```

| 选项 | 说明 |
| --- | --- |
| `-o`, `--output-folder <path>` | 项目根目录，默认为解决方案名称。 |
| `--dir <path>` | 前端子目录，默认 `vue`。须在项目内、后端目录外。 |
| `--port <n>` | 前端开发端口，默认 `4200`。取 1 到 65535 的十进制整数。 |
| `--backend <url>` | 指定 API 地址。默认自动检测，无法检测时使用 `https://localhost:44300`。 |
| `--no-backend` | 仅生成前端，直接写入项目根目录，忽略 `--dir`。 |
| `--modules <list>` | 用逗号分隔的完整列表替换[默认模块](#module-selection)。 |
| `--sample-crud` | 添加图书示例。与 `--no-backend` 合用时，由现有后端提供 Books API。 |
| `--template <dir>` | 指定自定义 Vue 模板目录。 |
| `--package-manager <name>` | 支持 `pnpm`（默认）、`npm` 和 `yarn`。 |
| `--skip-install` | 跳过依赖安装。 |
| `--skip-proxy` | 跳过应用代理生成。 |
| `--with-source-code <list>` | 安装后[复制源码](#add-package)。传入逗号分隔的包名或 `all`。 |
| `--dry-run` | 预览前端输出，跳过后端生成和依赖安装。 |

`abpv new` 默认向 `abp new` 传入 `-t app -u no-ui`。用 `-t <template>` 选择后端模板，`-uost` 指定开源模板。省略 `-uost` 时，官方 CLI 根据登录和许可状态选择模板。数据库、认证服务等选项会原样转交给 `abp new`。

预览时还没有后端可供检查。省略 `--modules` 时，预览采用[纯前端默认模块](#module-selection)，实际创建时根据生成的后端引用选择模块。

::: details 参数传递与延后复制源码

选项值可以单独传入或写成 `=value`，值中的 `=` 会保留。缺少必填值或端口无效时，CLI 会报错。`abpv` 自行处理 `-csf` 和 `--create-solution-folder`，避免嵌套项目目录。由于已指定 Vue 前端，不能传入 `-u` 或 `--ui-framework`。

同时传入 `--with-source-code` 和 `--skip-install` 时，请先安装依赖，再运行提示中的命令复制源码。

:::

## switch-ui {#switch-ui}

`abpv switch-ui [options]`

给已有的 ABP 解决方案添加 Vue 前端。标准布局会在 `aspnet-core/` 同级添加 `vue/`，平铺后端保留在原位。先保存工作，在解决方案根目录、后端目录、前端目录或其子目录中预览变更。

```bash
abpv switch-ui --dry-run
```

::: warning 目标 Vue 目录已存在时
两种模式都会先备份已有的目标 Vue 目录，再生成新前端。`keep` 只保留原来的 Angular 和 React 目录。备份名称被占用时，CLI 会选择空闲编号。
:::

**并行迁移**时，为 Vue 选择单独的端口。先预览同一组参数。

```bash
abpv switch-ui --mode keep --port 5173 --dry-run
```

确认变更后执行。

```bash
abpv switch-ui --mode keep --port 5173
```

**替换原前端**时，默认的 `replace` 模式会将 `angular/` 和 `react/` 改名备份。下例从项目的上级目录执行。

```bash
abpv switch-ui --solution ./Acme.BookStore --mode replace
```

| 选项 | 说明 |
| --- | --- |
| `--solution <path>` | 指定项目根目录或后端目录。默认从当前目录向上查找。 |
| `--mode <mode>` | `replace`（默认）备份 Angular 和 React 目录，`keep` 保留原目录。 |
| `--dir <path>` | 前端子目录，默认 `vue`。 |
| `--port <n>` | 前端开发端口，默认 `4200`。 |
| `--modules <list>` | 用逗号分隔的完整列表替换[自动选择的模块](#module-selection)。 |
| `--template <dir>` | 指定自定义 Vue 模板目录。 |
| `--package-manager <name>` | 支持 `pnpm`（默认）、`npm` 和 `yarn`。 |
| `--skip-install` | 跳过依赖安装。 |
| `--skip-proxy` | 跳过应用代理生成。 |
| `--with-source-code <list>` | 安装后[复制源码](#add-package)。传入逗号分隔的包名或 `all`。 |
| `--skip-backend-config` | 保留后端配置，按需导出待手工合并的本地化资源。 |
| `--force` | 允许 Git 工作区存在未提交的修改。 |
| `--dry-run` | 预览文本差异、目录改名和二进制文件变化。跳过写入和安装。 |

CLI 会保留 JSON 注释，C# 实现文件保持原样。修改前会备份文件，失败时回滚本次文件变更。依赖安装和其他外部进程的影响需另行检查。

转换后，检查前端来源、OpenIddict 客户端 `RootUrl`、CORS、回调白名单和已有的 `AngularUrl`。使用 `--skip-backend-config` 时，请手动配置这些值。并行运行时，需允许两个前端的来源和回调地址。

**重新运行 DbMigrator** 更新客户端记录，重启服务并[验证登录](/zh/guide/existing-solution)。

## 模块选择 {#module-selection}

`new` 和 `switch-ui` 默认根据后端的包引用和项目引用选择 Vue 模块。`--modules <list>` 会**替换整份选择**。所需的 API、权限和许可仍由后端提供。

没有本地后端时，默认选择 `account`、`identity`、`tenant-management`、`setting-management` 和 `feature-management`。

```bash
abpv new Acme.Basic --no-backend --backend https://localhost:44305
```

要为 Pro 后端生成账户 Pro、身份管理 Pro 和聊天界面，请同时选择聊天依赖的设置管理。

```bash
abpv new Acme.Pro --no-backend --backend https://localhost:44305 \
  --modules account-pro,identity-pro,chat,setting-management
```

- `account` 与 `account-pro`、`identity` 与 `identity-pro`、`tenant-management` 与 `saas` 这三组中，每组最多选一个。
- `account-pro-admin`、`chat` 和 `cms-kit-pro` 均依赖 `setting-management`，缺少时 CLI 会报错。
- 其他可选 Pro 模块包括 `audit-logging`、`language-management`、`text-template-management`、`openiddict-pro`、`gdpr` 和 `file-management`。
- 权限管理为其他模块提供对话框，不能单独选择。

CLI 保留必要的 peer 依赖，移除未选模块的条件依赖和样式导入，并将结果记录在 `package.json` 的 `abpVue.modules` 中。创建项目后，请按[手工接入指南](/zh/modules/manual-integration)添加模块。单独编辑记录不会更新注册代码。

使用 `--no-backend` 或 `--skip-backend-config` 时，部分模块需要[手工合并本地化资源](/zh/modules/manual-integration#module-localization)。

## proxy {#proxy}

`abpv proxy <add|refresh|remove> [options]`

在前端目录运行。先启动后端，从 `api-definition.modules` 查找业务模块 ID，下例使用 `app`。内置模块可直接从对应包的 `/proxy` 入口导入服务。

```bash
abpv proxy add --module app
```

`add` 将指定模块加入已有列表。传入 `all` 时，CLI 记录本次展开的模块 ID，后续刷新仍使用这份列表。

将生成的 DTO、枚举、基于 Promise 的服务、验证器和权限常量与 `src/proxy/generate-proxy.json` 一起提交。若元数据有误，请先修正后端再生成。调用服务和取消请求的示例见 [API 代理](/zh/guide/backend)。

### 刷新或移除客户端

后端变更后，先预览受影响的文件。`refresh` 默认复用已记录的模块 ID 和选项，包括显式设置的 `false`。**在 `refresh` 中传入 `--module` 会替换整份模块列表。**

```bash
abpv proxy refresh --dry-run
```

确认后再写入文件。

```bash
abpv proxy refresh
```

仅在需要移除模块时执行 `remove`。它会重新生成其余客户端。

```bash
abpv proxy remove --module app
```

| 选项 | 说明 |
| --- | --- |
| `-m`, `--module <ids>` | 逗号分隔的模块 ID。`add` 和 `refresh` 也接受 `all`。`remove` 必须明确指定 ID。 |
| `--target <dir>` | 输出目录，默认 `src/proxy`。 |
| `--service-type <type>` | 支持 `application`（默认）、`integration` 和 `all`。 |
| `--root-namespace <name>` | 从生成目录中去掉指定命名空间前缀。 |
| `--api-name <name>` | 覆盖远程服务名。 |
| `--core-import <path>` | 覆盖 Core 导入路径，也可用于生成 Core 自身代理。 |
| `--no-index` | 跳过索引文件。 |
| `--no-validators` | 跳过验证器映射。 |
| `--no-policy-names` | 跳过权限常量。 |
| `--dry-run` | 预览将写入和移除的文件。 |

首次添加模块时可在终端交互选择。CI 中请明确指定模块 ID。

### 元数据来源 {#metadata}

`proxy` 和 `generate` 共用以下选项。在线生成时，CLI 按顺序查找后端地址，找到后即停止。

1. `--url <backend>`。
2. 代理记录中的地址。用 `abpv proxy refresh --url <backend>` 切换地址。
3. `public/dynamic-env.json` 中的地址。
4. 项目环境文件中的 `VITE_API_URL`。

| 选项 | 说明 |
| --- | --- |
| `--url <backend>` | 指定后端地址，优先于已记录的地址。 |
| `--token <token>` | 读取需要登录的元数据。 |
| `--insecure` | 仅限本地开发。CLI 接受开发证书，浏览器信任设置保持不变。 |
| `--source <file>` | 读取已保存的 `api-definition.json`。 |
| `--config-source <file>` | 读取与 `--source` 配套的 `application-configuration.json`。 |

::: details 使用已保存的 JSON 文件离线生成

`--source` 和 `--config-source` 应来自相同的后端版本与上下文。应用配置提供对象扩展验证器和已授予的权限名。请勿在文件中保存访问令牌。

```bash
abpv proxy add --module app \
  --source ./metadata/api-definition.json \
  --config-source ./metadata/application-configuration.json
```

离线刷新时，需要再次指定文件。

```bash
abpv proxy refresh --dry-run \
  --source ./metadata/api-definition.json \
  --config-source ./metadata/application-configuration.json
```

:::

## generate {#generate}

`abpv generate <entity> [options]`

先为提供 Books API 的模块[生成代理](#proxy)，再从前端目录预览增删改查页面和路由。

```bash
abpv generate Book --dry-run
```

请使用实际的后端基础权限名。下例会生成 `src/pages/BooksPage.vue` 并向 `src/routes.ts` 添加路由。

```bash
abpv generate Book --policy BookStore.Books --icon "bi bi-book"
```

CLI 根据 HTTP 端点推断列表、详情、新增、更新和删除操作，并用已记录的代理选项匹配 DTO 和服务名。获取 API 定义时可用与 `proxy` 相同的[元数据选项](#metadata)。

| 选项 | 说明 |
| --- | --- |
| `-m`, `--module <id>` | 仅在指定模块中搜索。 |
| `--target <dir>` | 页面目录，默认 `src/pages`。 |
| `--proxy <dir>` | 代理目录，默认 `src/proxy`。 |
| `--routes <file>` | 路由文件，默认 `src/routes.ts`。 |
| `--no-router` | 跳过路由和菜单项的插入。 |
| `--resource <name>` | 覆盖后端默认本地化资源。 |
| `--route <path>` | 指定路由路径。 |
| `--menu <key>` | 指定菜单项的本地化键。 |
| `--icon <class>` | 指定菜单图标类名。 |
| `--policy <name>` | 设置基础权限。复用匹配的操作权限，否则追加 `Create`、`Update` 或 `Delete` 后缀。 |
| `--auto-imports`, `--no-auto-imports` | 启用或禁用自动导入。默认读取 `package.json` 中的 `abpVue.autoImports`。 |
| `--extension-module <name>` | 旧版兼容选项。应用页面不注册模块扩展。 |
| `--force` | **替换整个已有页面**，包括手工修改。已有路由仍会保留。 |
| `--dry-run` | 预览页面和路由变更。 |

生成的 Vue 页面由应用维护。请检查列、控件、关联选择、文案、权限和复杂属性。更新时保留并发戳与扩展属性，并以服务端验证为准。详见[业务页面](/zh/guide/crud-page)，也可以[从头编写图书管理页面](/zh/tutorials/)。

## add-package / eject {#add-package}

`abpv add-package <packages> --with-source-code [options]`

`abpv eject <packages> [options]`

以上命令将已安装包的源码复制到应用中。安装模块请使用包管理器，再按[模块指南](/zh/modules/)注册。复制前可先列出可选包并预览变更。

```bash
abpv add-package --list-source-ready
abpv add-package @lsw-abpvue/identity --with-source-code --dry-run
```

复制身份管理模块时，从以下两条命令中**任选一条**。`eject` 会自动带上 `--with-source-code`。

```bash
abpv add-package @lsw-abpvue/identity --with-source-code
```

```bash
abpv eject @lsw-abpvue/identity
```

| 参数或选项 | 说明 |
| --- | --- |
| `<packages>` | 逗号分隔的包名或 `all`。 |
| `--with-source-code` | 使用 `add-package` 复制源码时必填。`eject` 自动启用。 |
| `--list-source-ready` | 列出可复制源码的包，无需传入包名。 |
| `--dry-run` | 预览文件和依赖变更。 |

`all` 仅选择应用的 `dependencies` 和 `devDependencies` 中可复制源码的 `@lsw-abpvue/*` 模块。框架和主题包需单独指定。下例额外包含 Basic Theme。

```bash
abpv add-package all,@lsw-abpvue/theme-basic --with-source-code
```

CLI 将文件复制到 `packages/<package-basename>`，调整 TypeScript 路径和构建别名，并在 `.abpvue/source-code.json` 中记录来源版本。已有目标目录和包名冲突会触发保护。新增直接依赖后请重新安装。

**本地副本由应用维护。** 更新时会保留本地源码及其来源版本。要恢复使用 npm 包，请保存修改，移除本地目录、路径、别名与源码记录，保留包依赖并重新安装。详见[源码维护](/zh/guide/source-code)。

## create-lib {#create-lib}

`abpv create-lib <name> [options]`

创建可复用的 Vue 模块包。模块名为必填参数，例如 `Blogging`。

```bash
abpv create-lib Blogging --package @acme/blogging-vue --target packages/blogging
```

| 选项 | 说明 |
| --- | --- |
| `--package <name>` | npm 包名，`Blogging` 默认使用 `abp-vue-blogging`。 |
| `--target <dir>` | 输出目录，`Blogging` 默认为 `./blogging`。目录已存在时会报错。 |
| `--description <text>` | 设置包描述。 |
| `--template <dir>` | 指定自定义库模板目录。 |
| `--dry-run` | 预览要创建的文件。 |

生成的包包含根入口、`/config` 和 `/proxy` 入口、可扩展的示例页、路由、组件键，以及构建、类型检查、声明和测试工具。

示例页先用 `RestService`，生成代理前即可编译。请按实际后端契约替换示例端点、权限和 DTO，然后[构建模块并在宿主应用中测试打包产物](/zh/development/module-development)，验证配置和懒加载路由。

## doctor {#doctor}

`abpv doctor [options]`

在前端目录运行只读诊断，检查开发环境、后端连接、证书、CORS、登录与回调配置、包版本及本地源码。

```bash
abpv doctor
```

| 选项 | 说明 |
| --- | --- |
| `--solution <path>` | 指定后端解决方案路径，默认向上查找。 |
| `--offline` | 跳过联网检查，报告会单独列出跳过的项目。 |
| `--token <token>` | 检查需要登录的元数据。分享结果前请移除令牌。 |

后端暂时不可用时，使用离线诊断。

```bash
abpv doctor --offline
```

在标准布局中，指定后端目录并检查登录后的元数据。

```bash
abpv doctor --solution ../aspnet-core --token "$ACCESS_TOKEN"
```

- 诊断识别 **ABP 11.0 和 10.7**，开源与商业模块的验证范围见[兼容性](/zh/release/compatibility)。
- 检查**代理是否过期**时，CLI 按记录的选项在内存中重新生成客户端，并与磁盘文件比较。可以预览[代理刷新](#proxy)查看差异。
- 遇到**对象扩展无法映射**时，检查后端属性类型与可见性。

若诊断通过但登录仍失败，请[查看浏览器请求](/zh/guide/troubleshooting)。

## update {#update}

`abpv update [options]`

在前端目录预览 `@lsw-abpvue/*` 包的版本变更。下例分别检查稳定版和 `alpha` 版本。

```bash
abpv update --dry-run
abpv update --tag alpha --dry-run
```

| 选项 | 说明 |
| --- | --- |
| `--to <version>` | 指定已发布的精确版本，优先于 `--tag`。 |
| `--tag <tag>` | 指定注册表标签，默认为 `latest`。预发布标签需显式指定。 |
| `--dry-run` | 预览依赖和迁移变更。 |

运行 `abpv update` 更新到 `latest`。若要指定版本，请将下例中的 `0.1.0` 换成不低于当前版本的目标版本。

```bash
abpv update --to 0.1.0
```

CLI 统一更新常规版本范围，保留 `^` 等修饰符，按版本顺序执行迁移，并报告跳过的标签、文件依赖、Git 依赖和本地源码。它会从已安装的更新日志或目标版本归档中汇总本地源码的上游变更。缺少日志或网络失败时会提示。

检查依赖清单后，重新安装依赖。

```bash
pnpm install
```

运行类型检查与构建，验证受影响的业务流程。请单独处理 .NET 后端升级、应用页面更新和本地源码合并。详见[升级指南](/zh/release/upgrading)。

## 配置、预览与自动化 {#configuration}

- `public/dynamic-env.json` 保存公开的前端、API 和认证地址，请勿存放密钥。
- `package.json` 记录依赖、`abpVue.modules` 和 `abpVue.autoImports`。
- `src/proxy/generate-proxy.json` 记录已选 API 模块和生成选项。
- `src/routes.ts` 是生成页面时默认写入的路由文件。
- `.abpvue/source-code.json` 记录本地源码位置和来源版本。
- `.abpvue/backend-localization/` 存放待手工合并的翻译文件。

使用 `--dry-run` 预览文件变更。数据库初始化和浏览器请求需单独验证。注意 `switch-ui --force` 允许工作区存在未提交修改，`generate --force` 则会替换整个页面。

在 CI 中锁定 CLI 和运行时版本，避免注册表标签变动影响结果。明确指定模块 ID 和元数据，审核生成文件，禁止提交访问令牌。依赖变更后先更新锁文件，再执行冻结安装。为后端生成、数据初始化、依赖安装、代理生成和前端构建分别保留日志，便于定位失败阶段。

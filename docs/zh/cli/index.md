# CLI

`@lsw-abpvue/cli` 提供等价的 `abpv` 与 `abpvue` 命令，用于创建 Vue 应用、接入 ABP 解决方案、生成业务代理和页面，以及维护前端。本篇集中介绍全部命令，可以通过本页目录定位具体章节。

`abp` 是 **ABP 官方 CLI**。`abpv new` 委托它创建后端，再配置 Vue。安装此 CLI 不会安装 .NET SDK、授予商业后端许可或安装后端模块。

## 安装与版本选择 {#installation}

```bash
npm install -g @lsw-abpvue/cli
abpv --help
npx @lsw-abpvue/cli --help
```

CLI 要求 Node 20.12 或更高版本，生成的 Vite 8 前端要求 Node `^20.19.0 || >=22.12.0`。生成后端还需目标版本的 .NET SDK 和官方 ABP CLI，见[环境要求](/zh/guide/prerequisites)。需要可重现结果时使用明确发布版本或标签；注册表标签可能移动。生成的前端会包含项目自己的 CLI 依赖：

```bash
cd vue
pnpm abpv --help
pnpm abpv proxy --help
```

维护项目时使用项目内的版本，使生成代码与运行时包一致。下文以 `abpv` 为例，`pnpm abpv` 调用的是项目本地同一命令。

| 任务 | 命令 |
| --- | --- |
| 创建后端与前端 | [new](#new) |
| 为已有解决方案添加 Vue | [switch-ui](#switch-ui) |
| 生成、刷新业务 API 客户端 | [proxy](#proxy) |
| 生成应用 CRUD 页面 | [generate](#generate) |
| 把已安装包的源码释放到应用 | [add-package / eject](#add-package) |
| 创建可复用模块 UI 包 | [create-lib](#create-lib) |
| 诊断环境与集成问题 | [doctor](#doctor) |
| 更新前端包版本 | [update](#update) |

## 创建应用：new {#new}

```bash
abpv new Acme.BookStore -d mongodb
abpv new Acme.BookStore --sample-crud
abpv new Acme.BookStore -o ./projects/bookstore --port 5173
abpv new Acme.Frontend --no-backend --backend https://localhost:44305
```

包含后端时，输出结构为 `<project>/aspnet-core/` 与 `<project>/vue/`。官方生成器默认接收 `-t app -u no-ui`。使用 `-t` 选择其他后端模板，数据库与独立认证服务等选项交给官方 ABP CLI；本工具的 `--template` 则指定前端模板目录。`-uost` 明确要求开源模板；未指定时，由官方工具的登录与许可状态决定后端模板。Vue 读取**生成后端的实际引用**，而不根据登录状态猜测版本类型。

| 选项 | 默认值与行为 |
| --- | --- |
| `-o`, `--output-folder <path>` | 整个项目的输出目录，默认解决方案名称。支持独立值和 `=value`。 |
| `--dir <path>` | 前端相对项目根的目录，默认 `vue`。必须位于项目内，且不能落入后端。 |
| `--port <n>` | 前端开发端口，默认 `4200`。要求 1 到 65535 的十进制整数。 |
| `--backend <url>` | 覆盖探测的后端 URL，也用于 `--no-backend`。 |
| `--no-backend` | 直接在项目输出目录生成前端，不额外套 `aspnet-core/` 或 `vue/`，此时不使用 `--dir`。 |
| `--modules <list>` | 逗号分隔的 UI 选择，见[模块选择](#module-selection)。 |
| `--sample-crud` | 添加 ABP Books 后端示例与 Vue 页面；与 `--no-backend` 组合时只生成页面，现有后端需提供 Books API。 |
| `--template <dir>` | 使用自定义前端模板目录。 |
| `--package-manager <name>` | `pnpm`（默认）、`npm` 或 `yarn`。 |
| `--skip-install` | 留待自行安装依赖。 |
| `--skip-proxy` | 留待自行生成应用代理。 |
| `--with-source-code <list>` | 安装完成后释放指定包的源码。 |
| `--dry-run` | 预览前端输出，不调用官方后端生成器，也不安装依赖。 |

`-csf` / `--create-solution-folder` 会被消费，避免多嵌套一层项目目录。其他后端选项原样转发，`-u` / `--ui-framework` 因 UI 已由 Vue 提供而不能传入。本工具选项缺值、端口不合法会报错，值中的 `=` 会保留。

预览无法检查尚未生成的后端。不明确指定 `--modules` 时，模块预览使用纯前端默认值；实际创建以后端结果为准。已有后端或前端目标目录受覆盖保护。写出前端不等于完成数据库初始化：请按照[创建解决方案](/zh/guide/new-solution)安装后端静态库、运行 DbMigrator 并启动各服务。

同时指定 `--with-source-code` 与 `--skip-install` 时，源码释放会延后，因为需要已安装包的归档内容。安装完成后执行输出提示中的命令。

## 接入已有解决方案：switch-ui {#switch-ui}

可以从解决方案根目录、后端、已有前端或它们的子目录运行：

```bash
abpv switch-ui --dry-run
abpv switch-ui --mode keep --port 5173
abpv switch-ui --solution ./Acme.BookStore --mode replace
```

标准布局会添加同级 `vue/`；平铺后端保持原位。`--solution` 接受项目根目录或后端目录。默认 `replace` 模式把已有 `angular/`、`react/` 改名备份；`keep` 保留这两个目录，适合并行迁移。目标 Vue 目录已存在时，两种模式都会先将它备份，再生成新前端。已有备份会保留，并选择空闲的编号名称。

| 选项 | 行为 |
| --- | --- |
| `--solution <path>` | 明确指定根目录，否则向上发现。 |
| `--mode <replace\|keep>` | 改名原 UI 或保留，默认 `replace`。 |
| `--dir`, `--port`, `--modules`, `--template` | 前端生成含义与 `new` 相同。 |
| `--package-manager`, `--skip-install`, `--skip-proxy`, `--with-source-code` | 安装与生成含义与 `new` 相同。 |
| `--skip-backend-config` | 不同步后端配置；需要的本地化文件会输出以便手工集成。 |
| `--force` | 允许 Git 工作区存在未提交修改，不代表“覆盖所有文件”。 |
| `--dry-run` | 输出文本差异、改名和二进制文件变化，不写入、不安装。 |

后端设置通过保留注释的 JSON 编辑更新，转换不修改 C# 实现文件。修改前会复制文件，失败时回滚自己的文件修改。先检查预览，并在允许脏工作区前保存已有工作。依赖安装和外部进程仍可能产生跟踪文本差异之外的影响。

适用时会同步前端来源、OpenIddict 客户端 RootUrl、CORS、重定向白名单与已有 AngularUrl。**之后重新运行 DbMigrator**，使数据库中的客户端回调记录与配置一致。`--mode keep` 还要求不同前端使用不同端口，并允许各自来源。[接入已有解决方案](/zh/guide/existing-solution)提供完整操作顺序。

## 选择模块 UI 与本地化 {#module-selection}

`new` 与 `switch-ui` 默认检查解决方案的 Application / HTTP 包引用，后端排除的可选模块不会被全部加回。`--modules` 替换这份选择，但不会安装缺少的后端端点、权限或许可。

| 模板选择 | 关系 |
| --- | --- |
| `account` / `account-pro` | 选择一套公开账户 UI。 |
| `identity` / `identity-pro` | 选择一套身份管理 UI。 |
| `tenant-management` / `saas` | 选择一套租户管理 UI。 |
| `setting-management`, `feature-management` | 共享管理界面。 |
| `account-pro-admin` | Account Pro 管理设置；要求 `setting-management`。 |
| `audit-logging`, `language-management`, `text-template-management`, `openiddict-pro`, `gdpr` | 可选商业后端模块 UI。 |
| `chat`, `cms-kit-pro` | 显式选择时分别要求包含 `setting-management`。 |
| `file-management` | 可选文件管理 UI。 |

```bash
abpv new Acme.Basic --no-backend --backend https://localhost:44305
abpv new Acme.Pro --no-backend --backend https://localhost:44305 --modules account-pro,account-pro-admin,identity-pro,saas,setting-management,feature-management,chat,file-management,cms-kit-pro
```

纯前端默认选择 `account,identity,tenant-management,setting-management,feature-management`。显式列表必须包含声明的前置模块；缺少时 CLI 报错说明，而不静默添加。Permission Management 是其他模块使用的支撑 UI 依赖，不是独立可选的模板路由块。保留某个 peer / 支撑包，不代表启用了它的管理路由。选择结果记入 `package.json.abpVue.modules`；未使用的条件依赖和模块样式导入会移除，必要运行时 peer 仍会保留。

只有 **Chat、File Management、CMS Kit Pro** 需要补充应用文案：支持的每种文化（`en`、`zh-Hans`、`zh-Hant`、`ar`）分别为 25、12、81 项。CLI 仅将选中模块的资源合并到后端应用的默认本地化资源，保留已有应用覆盖。开源选择不会收到这些词典，其他模块直接消费后端资源。

使用 `--no-backend` 或 `switch-ui --skip-backend-config` 时，需要的 JSON 与说明会输出到 `.abpvue/backend-localization/`。合并到自己的后端资源并重启或重新加载之后，相关标签才能解析。以后手改 `abpVue.modules` 不会再次执行集成。项目创建后添加模块，请按[模块文档](/zh/modules/)处理后端、包、provider、路由、样式与文案。

## 生成 API 客户端：proxy {#proxy}

在前端目录运行：

```bash
abpv proxy add --module app
abpv proxy refresh --dry-run
abpv proxy refresh
abpv proxy remove --module app
```

`add` 选择单个、逗号分隔的多个模块 ID 或 `all`；`refresh` 重放 `src/proxy/generate-proxy.json`；`remove` 移除指定选择并重新生成剩余部分。ID 来自 `api-definition.modules`，不一定等于 npm 包名或项目名。

| 选项 | 默认值与行为 |
| --- | --- |
| `--module`, `-m <ids>` | add/remove 的选择；适用时支持交互选择。 |
| `--target <dir>` | `src/proxy`。 |
| `--url <backend>` | 明确 `--url` 优先，其次代理元数据已记录 URL，再读项目运行时配置，最后 `VITE_API_URL`。 |
| `--source <file>` | 使用已保存 API 定义 JSON，代替实时后端。 |
| `--config-source <file>` | 与 `--source` 配套的应用配置 JSON。 |
| `--token <token>` | 读取认证后的元数据，包括已授予权限名。 |
| `--insecure` | CLI 获取元数据时接受本地开发证书。 |
| `--service-type <type>` | `application`（默认）、`integration` 或 `all`。 |
| `--root-namespace <name>` | 从生成目录中去掉指定前导命名空间。 |
| `--api-name <name>` | 覆盖生成的远程服务名。 |
| `--core-import <path>` | 高级 Core 导入路径覆盖，包括生成 Core 自己的代理。 |
| `--no-index`, `--no-validators`, `--no-policy-names` | 关闭相应生成输出。 |
| `--dry-run` | 预览输出，不写文件。 |

输出包括 DTO 接口与枚举、基于 Promise 的服务、验证器、权限常量和可选桶文件。元数据会保存选项，包括明确的 false，以便重现刷新。已记录 URL 优先于后来运行时文件的修改；明确改目标时使用 `proxy refresh --url <backend>`，页面生成也沿用该 URL 优先级。将生成业务代理与记录一起提交。不要手改生成 DTO 来掩盖后端元数据问题。

```bash
abpv proxy add --module app --source ./metadata/api-definition.json --config-source ./metadata/application-configuration.json
abpv proxy refresh --source ./metadata/api-definition.json --config-source ./metadata/application-configuration.json --dry-run
```

离线文件应来自相同后端版本与上下文，保存元数据时不要包含访问令牌。`--insecure` 不改变浏览器证书信任或生产 TLS。内置模块服务已由其包的 `/proxy` 入口导出；重复生成就意味着应用要维护第二份代理。[API 代理](/zh/guide/backend)说明如何消费与取消请求。

## 生成业务页面：generate {#generate}

```bash
abpv generate Book --dry-run
abpv generate Book --policy BookStore.Books --icon "bi bi-book"
```

先生成应用代理。此命令创建 `src/pages/BooksPage.vue`，并在 `src/routes.ts` 插入路由。它根据 HTTP 形状推断列表、详情、创建、更新和删除，再根据已记录代理选项匹配实际生成的服务与 DTO 名，不依赖固定 C# 方法名。

| 选项 | 默认值与行为 |
| --- | --- |
| `--module`, `-m <id>` | 缩小 API 定义搜索范围。 |
| `--target <dir>`, `--proxy <dir>` | `src/pages` 与 `src/proxy`。 |
| `--routes <file>`, `--no-router` | `src/routes.ts`；也可跳过路由插入。 |
| `--resource <name>` | 未指定时使用后端默认本地化资源。 |
| `--route <path>`, `--menu <key>`, `--icon <class>` | 覆盖推断的路由与菜单元数据。 |
| `--policy <name>` | 基础权限；复用匹配的操作权限，否则使用 Create/Update/Delete 后缀。 |
| `--url`, `--source`, `--config-source`, `--token`, `--insecure` | 元数据输入含义同 proxy。 |
| `--auto-imports`, `--no-auto-imports` | 未覆盖时，共用 API 导入遵循 `package.json.abpVue.autoImports`。 |
| `--extension-module <name>` | 旧版兼容选项；应用页面不注册模块扩展。 |
| `--force` | 替换**整个已有页面**。 |
| `--dry-run` | 预览推断页面与路由变化。 |

页面是应用自己维护的普通 Vue 代码，列、控件、请求、权限和模态状态在同一处。检查推断字段、关联选择、业务文案和权限，复杂属性需要手工实现。更新时保留并发戳与扩展属性，以服务端验证为准。已有路由会保留，生成器不能把新页面移到已占用路由。[业务页面](/zh/guide/crud-page)解释生成行为，[BookStore 教程](/zh/tutorials/)从头实现一个完整图书管理页面。

## 释放已安装源码：add-package 与 eject {#add-package}

```bash
abpv add-package --list-source-ready
abpv add-package @lsw-abpvue/identity --with-source-code --dry-run
abpv add-package @lsw-abpvue/identity --with-source-code
abpv eject @lsw-abpvue/identity
abpv add-package all,@lsw-abpvue/theme-basic --with-source-code
```

`add-package` 要求 `--with-source-code`，**不负责安装 npm 包**。安装模块请使用包管理器，再按模块文档注册。`eject` 是自动带上 `--with-source-code` 的别名。两者接受逗号分隔的位置参数、`--list-source-ready` 与 `--dry-run`。

源码复制到 `packages/<package-basename>`，TypeScript 路径与构建别名将原导入名解析到本地，必要直接依赖会加到应用，`.abpvue/source-code.json` 记录来源版本。依赖清单变化后重新安装。已有目标目录与同名包 basename 冲突受保护。`all` 展开应用清单 dependencies / devDependencies 中的直接 `@lsw-abpvue/*` 依赖并排除框架层，不递归扫描 node_modules，也不自动选择任意第三方模块。在该范围内选择可释放模块包；框架和主题包需要明确指定，上例额外包含 Basic Theme。

本地源码从此由应用维护。更新会报告较新的变更记录，不覆盖源码，也不推进其记录版本。恢复 npm 时移除本地源码目录、路径与别名配置及源码记录，保留包依赖并重新安装。[源码维护](/zh/guide/source-code)说明何时选择源码释放、贡献者或替换组件。

## 创建模块包：create-lib {#create-lib}

```bash
abpv create-lib Blogging --package @acme/blogging-vue --target packages/blogging
```

| 选项 | 行为 |
| --- | --- |
| 位置参数 name | 必填模块标识，例如 `Blogging`；缺失时报错。 |
| `--package <name>` | `Blogging` 默认 `abp-vue-blogging`（kebab-case）。 |
| `--target <dir>` | `Blogging` 默认 `./blogging`（kebab-case）。 |
| `--description <text>` | 包描述。 |
| `--template <dir>` | 自定义库模板。 |
| `--dry-run` | 预览脚手架。 |

独立包包含根入口、`/config`、`/proxy`、可扩展起始页、路由、组件 key、构建与类型检查及测试配置、声明处理工具。起始页使用 RestService，所以业务代理生成前也能编译。起始端点、权限、DTO 是示例，需要换成自己的后端契约。构建后安装到宿主，注册轻量配置与懒路由，并验证打包产物。完整流程见[模块开发](/zh/development/module-development)。

## 诊断项目：doctor {#doctor}

在前端目录运行；上面的标准布局中，后端目录为 `../aspnet-core`：

```bash
abpv doctor
abpv doctor --offline
abpv doctor --solution ../aspnet-core --token "$ACCESS_TOKEN"
```

`doctor` 读取项目，报告环境、后端可达性、证书、CORS / 客户端 / 回调配置、版本、代理新鲜度、对象扩展覆盖及已释放源码。`--solution` 指定后端解决方案路径，`--offline` 跳过联网检查，`--token` 补全认证元数据检查；跳过的项目会单独标出。

诊断识别的 ABP 版本为 **10.7 和 11.0**。开源与商业模块的验证范围见[兼容性](/zh/release/compatibility)。代理新鲜度使用已记录选项在内存重新生成并比较文件。扩展覆盖报告无法映射的后端属性。出现此报告时检查属性类型与可见性配置。

CLI 检查通过但登录仍失败时，按照[问题排查](/zh/guide/troubleshooting)检查浏览器请求与响应。分享认证诊断结果前移除令牌。

## 更新前端包：update {#update}

```bash
abpv update --dry-run
abpv update --tag alpha --dry-run
abpv update --to 0.1.0
pnpm install
```

`--to <version>` 指定精确版本，否则解析注册表中的 `--tag <tag>`（默认 `latest`）。预发布通道需要明确选择。命令统一更新普通 `@lsw-abpvue/*` semver 范围，并保留 `^` 等修饰符；标签、file / Git 依赖和已释放源码包会被列出并保持原样。

已注册迁移按版本顺序执行。已释放源码会获得相关新变更记录摘要，优先读已安装记录，必要时读取精确目标归档；缺少记录或网络失败会报告。本地源码不会自动合并，命令也不安装更新后的依赖。检查清单、安装、类型检查与构建，并验证受影响流程。它不会升级 .NET 后端，也不会重新生成应用自己维护的页面。详见[升级](/zh/release/upgrading)。

## 配置、预览与自动化 {#configuration}

| 文件 | 职责 |
| --- | --- |
| `public/dynamic-env.json` | 公开前端、API、认证地址，不放秘密。 |
| `package.json` | 依赖版本、`abpVue.modules`、自动导入偏好。 |
| `src/proxy/generate-proxy.json` | 业务代理选择与可重放选项。 |
| `.abpvue/source-code.json` | 已释放源码路径与来源版本。 |
| `.abpvue/backend-localization/` | 未写入后端配置时的手工文案集成文件。 |
| `src/routes.ts` | 应用路由；页面生成默认插入这里。 |

会写入的命令支持 `--dry-run`，`doctor` 只读。预览描述的是该命令拟执行的工作，不代表后续数据库初始化或浏览器请求成功。分别阅读覆盖规则：`switch-ui --force` 允许脏工作区，`generate --force` 替换页面。

CI 中锁定 CLI 与运行时版本，提供明确元数据与选择，接受重新生成文件前检查预览。按数据策略提交已审核代理输入与选项，不提交令牌。源码释放增加直接依赖后可能需要更新锁文件，应先明确更新，再执行生产冻结安装。区分后端生成、初始化、依赖安装、代理生成和前端构建日志，便于识别需要修复的阶段。

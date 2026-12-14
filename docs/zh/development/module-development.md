# 设计模块 UI

可复用模块 UI 是供不同主题、路由与扩展需求的应用消费的包。其公开设计包括配置、代理、组件 key、页面与定制契约；一张能运行的页面还不等于完整模块接入契约。

本专题从创建、构建和接入一个包开始，再解释它的公开契约与组装过程。[CLI 手册](/zh/cli/#create-lib)列出生成选项。

## 创建并接入模块包

在已有 ABP 解决方案根目录执行。此例将模块放在 `packages/blogging`，宿主前端位于同级 `vue/`：

```bash
abpv create-lib Blogging --package @acme/blogging-vue --target packages/blogging
cd packages/blogging
pnpm install
pnpm build
```

脚手架使用 `/api/blogging` 与 `Blogging.Blogging` 权限作为起点。先按下文的后端契约修改代理、字段、权限和本地化，再重新构建。CLI 不会创建对应后端模块。

仍在 `packages/blogging` 中打包，然后将归档安装到宿主：

```bash
pnpm pack --pack-destination ../../artifacts/blogging
cd ../../vue
pnpm add ../artifacts/blogging/acme-blogging-vue-*.tgz
```

这里使用刚创建目录中的唯一归档。如果目录已有多个版本，安装时改用 `pnpm pack` 实际输出的那个文件名。包版本由当前 CLI 写入，不必假定固定版本。归档包含三个公开入口的构建结果；宿主不需要库的源码别名。

在宿主 `src/main.ts` 导入配置，并把 `bloggingConfig` 加到已有的 `createAbpApp` providers 数组中，保留 Core、路由、OAuth、主题和其他模块注册：

```ts
import { provideBloggingConfig } from '@acme/blogging-vue/config';

const bloggingConfig = provideBloggingConfig();
```

在宿主 `src/routes.ts` 创建路由，并把 `bloggingRoute` 加到已有 routes 数组中：

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';

const bloggingRoute = lazyRoutes('/blogging', () =>
  import('@acme/blogging-vue').then(module => module.createBloggingRoutes()),
);
```

Config 注册菜单，路由注册负责加载页面，二者都需要。后端提供相应权限与本地化后，运行宿主的 `pnpm typecheck`、`pnpm build` 和开发服务器；使用有 `Blogging.Blogging` 权限的账号打开 `/blogging`。下面解释这条接入路径背后的包与页面契约。

## 按职责划分入口

| 入口                   | 职责                                                     | 消费方                     |
| ---------------------- | -------------------------------------------------------- | -------------------------- |
| 根入口                 | 页面、路由工厂、公开组件 key 与页面选项。                | 懒加载路由与页面定制。     |
| `/config`              | 轻量菜单与 provider 配置、权限与路由名、业务事件 token。 | 应用启动，不提前加载页面。 |
| `/proxy`               | 生成 DTO、服务、枚举与验证器。                           | 模块实现与类型化应用集成。 |
| `/style.css`（若提供） | 模块专属布局样式。                                       | 应用明确导入样式。         |

配置导入应保持轻量：导入权限常量不能把全部页面与具体主题一起带入启动。公开事件放在所属模块的共享入口，使生产者与订阅者导入同一 token 身份。

生成的 root / config / proxy 声明必须能被工作区外的消费方解析。验证打包归档，不能以工作区别名可用证明发布可用。

## 先定义后端契约

明确哪个后端模块与版本提供端点、哪个远程服务名选择基址、各操作由哪些权限授权、可见文本来自哪个资源，再根据元数据生成代理。保留 DTO 可空与可选语义，更新时按要求发送并发戳与扩展属性。

脚手架端点与权限是教学默认值，`create-lib` 无法从任意名称推断生产模块。同步修改起始模型、查询形状、命令、错误和权限，再验证真实请求。隐藏按钮不能保护端点，前端验证也不代替后端规则。

## 设计注册与路由

宿主在启动时注册轻量 provider，通过工厂加载模块路由。工厂接受支持的页面贡献者 map，并建立页面作用域配置。定义稳定默认路由前缀，只有实现能够一致处理时，才承诺可挂载到其他前缀。

菜单可见性与路由授权分别处理：没有菜单的路由仍可被直接访问，菜单组的子项也可能使用不同权限。沿用框架[路由契约](/zh/concepts/routes-and-menu)，不要在主题内部复制第二套导航状态。

包管理器安装包不会自动注册 provider、路由、全局宿主或样式，文档需要明确说明四者。模块使用抽屉、实体历史宿主或设置页签时，说明挂载位置与清理方式。

## 模块页面如何组装

库脚手架明确呈现运行时顺序。以下文件属于同一契约，不是需要重复注册的独立示例：

| 文件或 API                                    | 发生的工作与时机                                       |
| --------------------------------------------- | ------------------------------------------------------ |
| `config/src/providers/*-config.provider.ts`   | 启动时注册菜单元数据，不加载页面组件。                 |
| `src/routes.ts` / `createXxxRoutes(options)`  | 懒导入创建携带宿主贡献者选项的路由记录。               |
| 路由 `meta.providers` / `provideXxx(options)` | 将贡献者 map 放入模块路由注入器。                      |
| `beforeEnter` / `withResolvers()`             | 渲染前，在匹配路由注入上下文执行扩展 resolver。        |
| `src/resolvers/extensions.resolver.ts`        | 按模块默认、后端属性映射、应用贡献者顺序组装。         |
| `AbpReplaceableRouteContainer`                | 根据稳定组件 key 选择已注册替换或 `defaultComponent`。 |
| 页面 / `useRecordEditor` provider             | 创建记录编辑状态，提供操作所需的页面命令 token。       |

下面是实际**尚未渲染的库模板**。`create-lib` 会把 `Sample` 与模板包名替换为指定模块与包。它用于理解组装，不要在应用中导入这个私有模板包：

<<< ../../../templates/lib/src/routes.ts

父级 `AbpRouterOutlet` 为嵌套路由建立注入器桥接，父级声明认证，子级声明页面权限与替换。可替换容器和路由 provider 都不实现创建、编辑与删除，这些命令存在于挂载页面中。

Resolver 获取当前注入器与 `ExtensionsService`，读取贡献者选项 token，并使用后端实体名称映射 `objectExtensions`。`mergeWithDefaultProps` 为列、创建与编辑组合默认值、映射属性与应用回调；`mergeWithDefaultActions` 组合默认和应用行操作、工具栏操作。这些工具替换组装后的贡献者列表，所以再次进入路由不会追加第二份。不要在每次导航无条件 `addContributor`，却没有相应归属与重置策略。

默认行操作通过 `data.getInjected` 解析 `SAMPLE_PAGE` 等页面命令 token，再调用 `edit(record)`。页面通过 `useRecordEditor` 提供该 token，能够访问当前查询与编辑器。任意替换组件必须渲染原页面，或自行提供所需命令契约；仅替换视觉容器不会提供这些命令。因此，一次操作要正常运行，同时需要宿主贡献者选项、路由作用域与已挂载页面上下文。

## 有意识地选择扩展契约

可复用 CRUD 页可以公开实体属性、实体操作、工具栏操作、创建字段和编辑字段，只发布页面实际消费的 map。报表、聊天会话或模板编辑器可能需要更窄的其他契约；复制五个无效 map 会制造误导 API。

选择 `YourModule.ItemsComponent` 等稳定替换值，跨版本保留已文档化 key；替换组件复用默认操作时，提供其要求的页面命令与记录上下文。贡献者回调晚于应用 setup 执行，应从回调提供的扩展上下文解析依赖，而不是在 await 后或无关事件回调中调用 `inject()`。

默认值与应用贡献者应有确定组合行为。说明插入、替换顺序、锚点缺失行为、权限、可见与禁用状态，并区分后端对象扩展映射与任意应用表单字段。见[扩展行为](/zh/customization/extension-behavior)与[对象扩展](/zh/customization/object-extensions)。

## 保持实现不依赖具体主题

从 `theme-shared` 导入控件契约，从 `components` 导入表格与扩展工具。业务模块不要依赖 `theme-basic`。`theme-shared` 自身只依赖 Core，UI 库属于具体主题。共享框架与模块依赖使用 peer，由宿主提供拥有 token 的包的单一实例。

请求与状态限制在服务或组件生命周期内。取消过时查询，可恢复写入失败保留输入，租户与用户上下文变化时清理状态。独立 Widget 需要刷新时，在确认业务变更后发布事件；需要等待结果的流程不要用事件协调。

## 一起发布 JavaScript 与声明

每个公共入口都需要运行时与声明文件，生成包使用以下形状：

```json
{
  "exports": {
    ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
    "./config": { "types": "./dist/config/index.d.ts", "import": "./dist/config/index.js" },
    "./proxy": { "types": "./dist/proxy/index.d.ts", "import": "./dist/proxy/index.js" }
  }
}
```

Vite 构建运行时入口，`vue-tsc` 为根入口、`config` 和 `proxy` 生成类型声明。脚手架会重写声明中的 Vue 导入路径，让安装包中的路径可以正常解析。自定义构建时请保留这一步。

发布 `dist` 目录。如果支持[将包源码复制到项目](/zh/guide/source-code)，还需发布对应的 `src`、`config/src` 和 `proxy/src`。请检查导入路径能否在工作区外解析，并确保公开入口指向的文件都已打包。

共享包放在 `peerDependencies`，本地开发可以额外声明 workspace devDependencies。使用选定包管理器打包，使 workspace 范围转换为可发布范围。把归档安装到不继承 monorepo 别名的消费方，再检查所有入口的类型。若根本没检查归档，包构建成功无法发现其中缺少 export 目标。

## 验证集成边界

构建并类型检查包，打包后安装到独立消费应用。验证 root / config / proxy 与样式导入、共享注入器与 token 单一实例、懒路由、真实后端 CRUD、支持的贡献者与替换行为。如果支持复制源码，请在安装直接依赖并配置路径别名后再次构建应用。

文档说明后端要求、注册、实际能力、权限与功能、扩展 key 与选项、边界，包含一个完整宿主示例及具体故障诊断。这些共同形成后续应用在模块演进时依赖的契约。

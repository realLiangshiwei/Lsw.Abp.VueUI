# 路由与导航

Vue Router 决定 URL 渲染哪个组件，ABP 集成增加认证/权限守卫、服务作用域、可替换页面容器、浏览器标题和应用导航元数据。菜单项与路由仍是不同对象，创建其中一个不会自动定义另一个的全部行为。

## 注册应用路由

```ts
import type { RouteRecordRaw } from 'vue-router';
import { LayoutType } from '@lsw-abpvue/core';

export const routes: RouteRecordRaw[] = [{
  path: '/books',
  component: () => import('./pages/BooksPage.vue'),
  meta: {
    title: 'BookStore::Menu:Books',
    requiresAuthentication: true,
    requiredPolicy: 'BookStore.Books',
    layout: LayoutType.application,
    routes: {
      name: 'BookStore::Menu:Books',
      iconClass: 'bi bi-book',
      order: 10,
      requiredPolicy: 'BookStore.Books',
    },
  },
}];
```

把路由传给 provideAbpRouter，宿主在应用初始化完成后安装路由，首次导航因此读取当前策略。meta.routes 可以是一个项目或数组，集入 RoutesService。meta.title 描述浏览器标签，页面标题和菜单标签各有绑定。示例中的策略与本地化资源应换成应用实际声明的名称。

## 路由元数据与守卫

| 元数据 | 含义 |
| --- | --- |
| requiresAuthentication | 让匿名访问者进入配置的认证流程 |
| requiredPolicy | 要求每个匹配路由记录的策略 |
| layout | 选择 application、account 或 empty 布局 |
| title | 本地化浏览器标题 |
| providers | 路由注入器提供者 |
| replaceableComponent | 路由容器使用的页面替换契约 |
| hideBreadcrumb | 为有意自带导航的页面隐藏应用面包屑 |

认证导航与权限拒绝是两件事，匹配父记录的策略也要通过。默认拒绝页不能要求刚被拒绝的同一策略，否则会循环。隐藏菜单或面包屑不保护 URL 或 API。

## 延迟模块路由与配置入口

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';

const identityRoute = lazyRoutes('/identity', () =>
  import('@lsw-abpvue/identity').then(module => module.createIdentityRoutes()),
);
```

启动时保留模块配置提供者，页面延迟加载。lazyRoutes 使用通配占位记录，使 /identity/users 等冷启动深链接可以先加载模块，再添加真实记录、移除占位记录并重新解析同一 URL。

每个模块前缀只注册一次。例如，身份管理和身份管理 Pro 共用同一个前缀，请只注册其中一个路由工厂。CLI 会处理这些选择，手动接入时请按[模块注册规则](/zh/modules/manual-integration#registration)检查路由。

## 导航树身份与修改

RoutesService 保存以名称标识的导航树，name 是稳定身份，通常也是本地化 key，parentName 组织父子，分组的 path 可以省略，order 控制排序。requiredPolicy 和 invisible 响应式过滤可见导航，不应拿翻译后的标题作为身份。

在模块配置注册后，通过 add、patch、remove 等公开树方法修改项目。增加菜单不创建 Vue 路由，删除菜单也不删除路由。应用导航、页头部件和用户菜单命令使用不同注册表，其呈现和插入点见[布局定制](/zh/customization/layout)。

## 明确读取与更新导航

| RoutesService API | 契约 |
| --- | --- |
| flat / tree | 全部条目及父子树的 computed ref |
| visible | 按策略和 invisible 过滤后的树 |
| groupedVisible | 分组的可见根节点，没有根节点声明 group 时为 undefined |
| add(items) | 添加条目，替换相同 name 的已有条目 |
| patch(name, props) | 修改指定条目，不存在时返回 false |
| remove(names) | 移除指定条目及全部后代 |
| removeByParam(props) | 移除匹配条目及后代，空条件不执行动作 |
| find(predicate) / search(props) | 未过滤树中的首个深度优先匹配项，没有时为 null |
| hasChildren(name) | 该条目在可见树中是否有子节点 |
| refresh() | 重新发布派生状态，普通响应式更新无需手动调用 |

隐藏或拒绝的父节点会让整个分支从可见导航中移除，即使某个子节点单独获得了授权。指定了不存在父节点的子项不会自动提升成根节点。search、find 查询已存储的树，不代表当前用户一定可以访问结果。

`group` 用于根节点分组；只有分组已启用时，未分组根节点才进入配置的 othersGroup。`breadcrumbText` 可提供独立面包屑标签。默认按 order 排序，缺省值视为零。Core 的 `withCompareFunc` 可提供替代比较器，应在启动时、服务捕获它之前注册。使用此比较器的共享页签树也受影响，因此保持排序契约一致。

## 作用域、解析器与可替换页面

`meta.providers` 声明匹配路由记录的提供者，`withResolvers` 在对应注入器中执行工作，并等待它们完成后展示页面；依赖应在 await 前获取。多个解析器相互并行，不应在独立回调之间隐含执行顺序。

`AbpRouterOutlet` 通过 Vue 组件树把匹配的路由注入器提供给子组件。`AbpDynamicLayout` 负责选择布局，布局内普通的 `RouterView` 不建立路由注入作用域。内置模块的父路由已经使用该出口。应用页面需要路由提供者时，应增加出口父路由，把页面放在它的子路由中：

```ts
import { defineToken } from '@lsw-abpvue/core';
import { AbpRouterOutlet } from '@lsw-abpvue/core/router';

export const REPORT_CONTEXT = defineToken<string>('REPORT_CONTEXT');
export const reportRoute = {
  path: '/reports',
  component: AbpRouterOutlet,
  meta: { providers: [{ provide: REPORT_CONTEXT, useValue: 'reports' }] },
  children: [{ path: '', component: () => import('./pages/ReportsPage.vue') }],
};
```

将这段放在 `src/routes.ts`，把 `reportRoute` 加入已有路由数组。`ReportsPage` 可以导入上方导出的 `REPORT_CONTEXT` Token，在 setup 中通过 Core 的 `inject` 得到 `'reports'`。

在模块出口内，`AbpReplaceableRouteContainer` 选择替换页面。该页面继承路由作用域，但必须自行提供被替换的页面局部命令与状态，见[依赖注入](/zh/concepts/dependency-injection)和[组件替换](/zh/customization/replacement)。

## 历史、深链接与标题

默认使用 Web history，服务器应为有效前端路由返回 SPA 外壳，同时保留 API 和静态资源响应。宿主无法提供路由回退时，可以用 withRouterHistory(createWebHashHistory()) 选择 hash history。子路径部署应明确配置历史/base，不能只改菜单路径。

标题策略在成功导航后运行，并跟随文化变化，失败导航保留当前标题。定制见[浏览器标题](/zh/core/title-strategy)。面包屑按路由/菜单元数据工作，除非页面提供完整替代导航，否则应保留。

## 相关主题

侧栏、顶栏呈现见[布局定制](/zh/customization/layout)，页签标题见[文档标题](/zh/core/title-strategy)，导航与深层链接失败见[故障排查](/zh/guide/troubleshooting)。

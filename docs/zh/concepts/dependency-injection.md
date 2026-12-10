# 依赖注入

ABP Vue 注入器在包之间连接共享服务、配置值与可替换行为。它是由 Vue 组件树承载的类型化服务容器，使用普通函数和显式提供者，不要求装饰器或构造参数元数据。

本文系统说明容器本身。生成的应用已经安装根注入器，完整宿主见[应用启动](/zh/development/startup)，可复用包的组织见[模块开发](/zh/development/module-development)。

## Token、服务与注入器

Token 标识一个值，提供者说明如何取得它，注入器拥有提供者并缓存解析后的实例。`InjectionToken<T>` 携带值类型，`ServiceOf<typeof SomeService>` 可以提取服务类型。`defineToken<T>` 定义抽象契约或配置值，`defineService(name, factory)` 定义带默认工厂的 Token。

身份由 Token 的 Symbol 决定，不由描述文字或 TypeScript 接口决定。一个 Token 只定义、导出一次，使用方导入同一个对象。同名的两次定义互不相干。可复用包采用 peer dependencies 也是这个原因：Core 出现两个物理副本时，它们的 Token 不再相同。

## 定义与解析服务

下面是一个完整模块：计数器只暴露只读 computed 状态与显式修改方法。把 `documentationCounterProviders` 加入应用提供者，再在组件 setup 中通过 Core 的 `inject` 获取 `DocumentationCounter`。

<<< ../../examples/foundation-injection.ts

工厂按需执行。稍后调用服务方法不需要重新进入注入上下文，因为方法使用已经取得的依赖。构造阶段不启动请求、计时器或订阅；需要开始工作时暴露 `init` 或显式操作。组合式函数可以封装注入，但函数名以 `use` 开头不会自动创建新实例。

## 提供者形式与注册顺序

| 形式 | 含义 |
| --- | --- |
| `useValue` | 返回给定对象或原始值，不复制对象 |
| `useFactory` | 在所属注入器上下文中执行无参数工厂 |
| `useClass` | 在该上下文中调用无参数构造函数 |
| `useExisting` | 解析另一个 Token，复用其值 |

```ts
import { defineToken, inject } from '@lsw-abpvue/core';

interface Greeting { text(): string }
const GREETING = defineToken<Greeting>('GREETING');
const PREFIX = defineToken<string>('PREFIX');
class GreetingService implements Greeting {
  private readonly prefix = inject(PREFIX);
  text() { return `${this.prefix}!`; }
}
const providers = [
  { provide: PREFIX, useValue: 'Hello' },
  { provide: GREETING, useClass: GreetingService },
];
```

工厂、类字段初始化器或构造函数内部可以调用 `inject`，容器不会分析构造参数。`useExisting` 创建别名；把同一个类分别注册给两个 Token 则会构造两份各自缓存的实例。同一注入器中，普通 Token 的最后一个提供者生效，因此有意覆盖默认实现时把覆盖项放在包默认项之后。`makeEnvironmentProviders` 组合应用级注册；`provideXxx` 与其 `withXxx` 特性用于宿主配置，不应随意当作页面局部配置。

## 解析顺序与实例生命周期

解析先查当前注入器缓存，再查当前提供者，然后逐级查父注入器。到根仍没有显式提供者时，才执行 Token 自带的默认工厂。没有提供者和默认工厂就抛错；显式提供者可以覆盖默认工厂。

显式提供者的结果由拥有它的注入器缓存。`defineService` 的默认实例由根缓存，即使第一次请求来自子注入器也是如此，其依赖也在根中解析。因此只在子作用域覆盖依赖，不会重新构造根服务。确实需要局部服务时，应在子作用域为服务本身注册工厂。

上面 `demonstrateCounterScopes()` 返回 `sharedRootInstance: true` 和 `rootLabel: 'Books: 0'`，子作用域的 `Orders` 不会改变根计数器。这里没有内置 transient 或 per-request 生命周期关键字，生命周期由提供者所属注入器与显式创建的作用域决定。

## 组件与路由作用域

在 setup 中同步调用 `provideAbp`，为本组件及后代创建注入器：

```ts
import { inject, provideAbp } from '@lsw-abpvue/core';
import { DOCUMENTATION_PREFIX } from './foundation-injection';

const pageInjector = provideAbp([
  { provide: DOCUMENTATION_PREFIX, useValue: 'Page' },
]);
const prefix = inject(DOCUMENTATION_PREFIX); // 'Page'
const prefixLater = () => pageInjector.get(DOCUMENTATION_PREFIX);
```

`provideAbp` 完成注册后，同一 setup 内 Core 的 `inject` 就能读取这个组件注入器。Vue 原生 `inject` 仍遵循 Vue 自己的规则，不能拿来代替 Core 注入。模板的自动导入把 Core 注入命名为 `injectAbp`，以便区分。

路由可以声明 `meta.providers`。`withResolvers` 在匹配的路由注入器中执行解析工作，`AbpRouterOutlet` 把该注入器提供给子路由组件。内置模块把这个出口放在父路由上。`AbpDynamicLayout` 只选择并渲染布局，不负责桥接路由注入器。

应用路由需要局部提供者时，应像[路由作用域](/zh/concepts/routes-and-menu)中的示例一样，将页面放在 `AbpRouterOutlet` 父路由下。出口仍然存活时，路由记录可以复用其注入器，并非每次导航都创建新的服务实例。

## 同步注入上下文

服务工厂、组件 setup、应用初始化器和显式上下文可以注入。上下文只覆盖同步执行区间，不是异步局部存储。

```ts
import { createInjector, defineToken, inject, runInInjectionContext } from '@lsw-abpvue/core';

const COUNT = defineToken<number>('COUNT');
const injector = createInjector([{ provide: COUNT, useValue: 3 }]);
const value = runInInjectionContext(injector, () => inject(COUNT));
const readLater = () => injector.get(COUNT);
// Destroy the manually owned injector after all callers have finished.
injector.destroy();
```

在第一个 `await` 之前获取依赖。把 async 回调传给 `runInInjectionContext`，也不能把上下文延长到首次挂起之后。后续回调保留服务引用，或在注入器存活时调用其 `get`。扩展回调通过 `data.getInjected` 访问所属模块/页面上下文，需要页面覆盖项时不要随意改用根上下文。

## 可选依赖与多值提供者

`inject(TOKEN, { optional: true })` 在缺少提供者和默认工厂时返回 `null`，但仍要求注入上下文。`injector.get(TOKEN, fallback)` 使用显式给定的后备值。可选查找不会掩盖循环依赖或真实工厂抛出的错误。

多值 Token 表示数组，每个 `multi: true` 提供者贡献一个元素：

```ts
import { createInjector, defineToken } from '@lsw-abpvue/core';

const TAGS = defineToken<string[]>('TAGS', { multi: true });
const root = createInjector([{ provide: TAGS, useValue: 'root', multi: true }]);
const child = createInjector([{ provide: TAGS, useValue: 'page', multi: true }], root);
const tags = child.get(TAGS); // ['root', 'page']
child.destroy();
root.destroy();
```

先返回父元素，再按本地注册顺序追加。Token 与提供者的 multi 标记必须一致，否则构造时抛出 `MultiProviderMismatchError`。没有提供者的多值 Token 不会自动变成空数组，允许缺省时应明确给出后备值。注册新行为使用提供者或所属服务的公开 API，不要修改注入得到的集合来模拟注册。

## 初始化与销毁

异步启动工作通过 `provideAppInitializer` 注册，初始化器按注册顺序串行执行并等待完成。Vue 插件和全局集成通过 `provideAppSetup` 注册，在初始化后、挂载前执行。提供者求值本身是同步的，async 工厂产生的是 Promise 值，不会自动等待成服务实例。

`onServiceDestroy` 在当前注入器上注册同步清理，钩子按注册顺序逆序执行。清理订阅、计时器和所属请求，保持幂等并避免抛错。组件注入器随组件销毁，`createAbpApp` 在应用卸载时销毁根。手工创建的注入器由创建者负责销毁；销毁手工父注入器不能代替对子注入器的显式生命周期管理。

## 测试与服务端边界

测试可以通过 `createInjector` 提供受控值，无需挂载整个应用。验证公开服务行为及真正需要覆盖的作用域，并销毁测试注入器，防止观察者泄漏到后续用例。

身份或环境不同的应用、服务端请求应使用各自的根。Token 可以放在模块级，因为它是不变身份；可变状态应留在工厂实例中，而不是模块级变量。平台服务提供浏览器安全的基础能力，但生成宿主是客户端 SPA，不是完整 SSR 集成。设计按请求隔离的服务端宿主前，阅读[平台边界](/zh/utilities/platform)。

## 排查解析失败

| 现象 | 检查 |
| --- | --- |
| `NullInjectorError` | 是否导入同一个 Token、所属包是否注册提供者，以及完整解析路径 |
| `OutsideInjectionContextError` | setup/工厂时机、是否跨过 await、事件回调是否重新注入 |
| `CircularDependencyError` | 报告的完整依赖环，是否应把初始化移出构造阶段 |
| `MultiProviderMismatchError` | Token 与所有提供者的 multi 标记 |
| `InjectorDestroyedError` | 回调是否逃出了已经销毁的页面或测试作用域 |
| 覆盖似乎未生效 | 提供者所属作用域、根默认缓存、注册顺序及包是否重复安装 |

修改提供者列表不会改变使用者已经持有的实例，应在首次解析前配置替换。UI 调整还需区分服务替换和[组件替换](/zh/customization/replacement)，它们使用不同的注册表和契约。

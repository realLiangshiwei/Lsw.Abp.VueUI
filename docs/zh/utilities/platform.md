# 平台服务

平台服务通过可注入契约为应用、测试与非浏览器宿主提供平台操作，各服务定义浏览器行为和回退方式。

## 显式访问平台能力

```ts
import { inject, StorageService, WindowService } from '@lsw-abpvue/core';

const storage = inject(StorageService);
const browser = inject(WindowService);
const rememberDensity = (density: 'compact' | 'comfortable') =>
  storage.setItem('my-app:catalogue-density', density);
const download = (contents: Blob) => browser.downloadBlob(contents, 'catalogue.csv');
```

在 setup 或工厂中执行这些代码。应用自行维护的存储 key 使用命名空间，不要改写框架 token 或会话 key。浏览器原生对象可能不存在，直接访问前要检查。服务方法已经负责操作和清理时，优先使用它。

| 服务 | 契约 |
| --- | --- |
| WindowService | 可缺省的 nativeWindow、open 与 downloadBlob |
| DocumentService | 可缺省的 nativeDocument、标题、方向、语言与 base URL |
| StorageService | 字符串键值操作、key 枚举与跨标签页通知 |
| CookieService | 浏览器可读 cookie 的 get、set、remove |

通过 core 的公开导出注入服务。共享代码直接使用浏览器全局对象，会增加非浏览器行为和测试归属的控制难度。

## 窗口与文档行为

浏览器之外，WindowService.nativeWindow 和 DocumentService.nativeDocument 是 undefined。WindowService.open 默认使用 `_blank` 和 `noopener,noreferrer`。downloadBlob 创建临时对象 URL 与隐藏链接，发起浏览器下载，移除链接并安排释放 URL。没有浏览器时，这两个操作不执行任何动作。

DocumentService 设置标题和根元素的 dir、lang；可选的 setLang 方法兼容替代实现。getBaseUrl 读取 base 元素的 href 属性，没有时返回 `/`。它不推断部署 API 地址或 OAuth issuer。

标题和本地化集成通常负责文档标题、语言及方向。优先配置这些集成，避免无关组件反复设置相同文档属性。参见[标题策略](/zh/core/title-strategy)与[本地化](/zh/concepts/localization)。

## 存储与变更通知

StorageService 提供 getItem、setItem、removeItem、keys 和 onChange。不存在的值返回 null。服务创建时检查 localStorage 可用性；浏览器存储不可用时，采用该服务实例独有的内存 Map。此回退不会跨服务实例或刷新保留。

onChange 报告同源其他标签页的 localStorage 写入，并返回退订函数。它不是本标签页的状态通知，也忽略 sessionStorage 事件。清空存储时 key、value 可能为 null。使用内存回退时，监听不执行任何动作。

本标签页视图使用响应式服务状态，持久化使用存储。设置看似丢失时，检查 origin、隐私或受限存储、key 命名空间以及实际服务实例。认证 token 存储另有契约，参见[身份认证](/zh/guide/authentication)。

## Cookie 的边界

CookieService.get 返回解码后的字符串或 undefined。set 接受 expires、path、domain、secure 和 sameSite，其中 path 默认 `/`。remove 使用与原 cookie 匹配的 path、domain。名称和值会编码后序列化给浏览器。

服务使用 document.cookie，不能读取 HttpOnly cookie、设置仅服务端支持的属性、查看其他 origin 的 cookie，或充当服务端请求 cookie jar。没有浏览器时，读取返回 undefined，写入和移除不执行动作。

Cookie 可访问性与请求凭据是不同问题。修改 JavaScript cookie 辅助函数，不会让跨域后端接受凭据，也不能绕过服务端防伪策略。

## 替换、隔离与服务端宿主

在消费者所属注入器提供替代实现。根默认服务保留在根解析的平台依赖，参阅 [DI 解析](/zh/concepts/dependency-injection)。

生成宿主是客户端 SPA。服务端宿主需要按请求持有并清理环境、传输和身份；平台服务回退提供安全的平台操作，路由、水合与认证需要各自服务端集成。

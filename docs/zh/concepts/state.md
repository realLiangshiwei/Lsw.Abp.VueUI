# 应用配置与状态

应用配置描述当前访问者的身份、租户、权限、文本、设置、功能和对象扩展。ConfigStateService 通过响应式选择器公开这份后端描述。

## 三类不同的状态归属

| 归属 | 示例 | 真正来源 |
| --- | --- | --- |
| `EnvironmentService` | API 地址、issuer、客户端 id、应用名称 | 宿主部署配置 |
| `SessionStateService` | 选择的租户、语言、浏览器会话 id | 浏览器选择，并与后端响应协调 |
| `ConfigStateService` | 当前用户、授予策略、生效值与文案 | 当前会话的 ABP 框架端点 |

本地选择租户不代表已获得该租户的访问身份，存有访问令牌也不能代替应用配置响应。业务查询结果、编辑草稿和勾选行属于页面或领域状态。

## 读取响应式值与快照

```ts
import { inject, ConfigStateService } from '@lsw-abpvue/core';

const config = inject(ConfigStateService);
const user = config.getOne('currentUser');
const policies = config.getDeep<Record<string, boolean>>('auth.grantedPolicies');
const userAtThisMoment = config.snapshot().currentUser;
const refresh = () => config.refreshAppState();
```

`getAll`、`getOne`、`getDeep` 以及设置、功能选择器返回 ComputedRef，脚本读取 `.value`，模板可以直接绑定。保留 computed 对象，不要只复制某个属性一次。`snapshot()` 用于命令式检查，赋给普通变量后不会自动响应更新。`getDeep<T>` 的 T 是调用方指定的类型，不会在运行时验证后端路径。

## 会话选择与持久化

SessionStateService 保存浏览器选择，不是服务端的当前用户记录。Core 在启动时调用其幂等 init，普通页面消费它，不再执行另一套启动流程。

| API | 含义 |
| --- | --- |
| getLanguage / getLanguage$ | 以快照或 computed ref 读取当前语言选择 |
| setLanguage | 保存选择，由 LocalizationService 协调文化加载 |
| onLanguageChange | 观察语言选择，返回退订函数 |
| getTenant / getTenant$ | 以快照或 computed ref 读取选中租户或 null |
| setTenant | 保存租户选择，本身不认证此租户 |
| onTenantChange | 观察租户选择，返回退订函数 |
| getSessionId | 读取或延迟创建持久的浏览器会话标识 |

默认实现使用 abpSession 存储，并跟随同源其他标签页的存储变化。语言选择还会更新浏览器文化 cookie 与文档语言。浏览器会话 id 不是授权服务器会话 id，也不是访问令牌。存储回退可能限制持久化，见[平台服务](/zh/utilities/platform)。

界面切换语言使用 LocalizationService.setLanguage，以便明确异步加载契约。选择租户使用账户集成，或有意协调[租户切换](/zh/core/multi-tenancy)。仅写入会话选择，不能保证当前有效策略和配置已经属于该选择。

## 读取与归一化的内容

刷新先请求不内嵌文案的 `/api/abp/application-configuration`，再为已选择或后端生效的文化请求 `/api/abp/application-localization`。文案合入完整状态后才一起发布。缺失集合与常见布尔值会得到安全默认值，例如空策略对象、空角色/语言数组、未认证状态。

这些默认值用于让消费者在启动时保持稳定，不代表后端支持相应能力。缺失设置仍是 undefined，未知策略仍会被拒绝。后端响应依旧是传输契约，TypeScript 无法验证任意扩展属性的全部运行时内容。

## 刷新与身份切换

自定义操作改变当前会话的生效配置后，等待 `refreshAppState()` 完成。重叠刷新采用最新结果语义：旧读取会被中止，不能覆盖最新结果。已有 computed 选择器会观察到状态替换。

OAuth 会协调登录、退出和会话同步后的刷新，语言切换只刷新本地化，不替换业务页面状态。`readAppState(config?)` 读取候选描述但不发布，供经过验证的会话切换使用。`clearIdentity()` 立即清除已认证身份、策略和设置，同时保留必要的本地化/租户上下文。这些底层方法用于流程编排，不用于在应用代码中伪造授权。

## 监听、测试与业务状态库

`onUpdate(callback)` 监听配置变化并返回取消函数，组件用 `useSubscriptions` 收集，服务用 `onServiceDestroy` 注册清理。只需要派生值时，优先使用现有选择器。

`setState(dto)` 替换、归一化状态并取消正在进行的刷新，适合受控测试或明确自行启动的宿主。它不是持久化接口：下一次后端刷新会覆盖本地编辑，后端仍按真实权限授权。可以同时使用 Pinia 等业务状态库，把业务数据放进去，身份从框架服务派生，不再复制一套用户状态。

## 使用对应状态持有者

从响应式服务读取当前用户、租户、权限和文本；业务行、选择和草稿由所属页面或领域 store 持有。另见[当前用户](/zh/core/current-user)、[多租户](/zh/core/multi-tenancy)和[本地化](/zh/concepts/localization)。

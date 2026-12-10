# 认证

认证确定访问者是谁，授权决定该访问者可以做什么。Core 暴露 `AuthService` 契约，`@lsw-abpvue/oauth` 通过 `provideAbpOAuth()` 提供实现，生成的应用已经完成注册。

默认浏览器应用使用带 PKCE 的授权码流程。账户模块页面与认证协议配置相关，但职责不同，选择 PRO 账户界面不会自动改变授权流程。

## 默认授权码流程

配置 `oAuthConfig.responseType: 'code'` 后，`navigateToLogin` 将浏览器转到授权服务器。服务器处理凭据、注册和找回，再把授权码返回已注册的 SPA 回调。客户端验证回调、用 PKCE 交换令牌，并刷新 ABP 应用配置后再使用认证身份。

这条流程中 Vue 应用不采集密码。授权服务器会话与 SPA 令牌状态不同，仅结束后者不一定结束前者。应保留生成的回调/启动处理，不要独立实现第二套回调页面。

## 配置客户端与地址

下面是[运行时环境](/zh/guide/configuration)中的 oAuthConfig 部分：

```json
{
  "issuer": "https://auth.example.com",
  "clientId": "BookStore_App",
  "responseType": "code",
  "scope": "offline_access BookStore",
  "redirectUri": "https://app.example.com",
  "postLogoutRedirectUri": "https://app.example.com",
  "silentRefreshRedirectUri": "https://app.example.com/silent-renew.html"
}
```

issuer 是浏览器实际可以访问的身份服务器，可以不同于 apis.default.url。使用后端种子的公开 SPA 客户端 id 与允许的 scope。登录、退出回调必须与注册精确匹配，包含协议、主机、端口和子路径。浏览器产物不能携带保密客户端密钥。offline_access 只请求刷新能力，不能替后端启用不支持的授权方式。

CLI 协助配置前端地址、CORS 和种子设置，修改种子配置后通过 DbMigrator 应用到数据库。开发代理可以转发发现和令牌请求，但浏览器重定向仍要求 issuer 可达。

## 使用认证契约

```ts
import { AuthService, inject } from '@lsw-abpvue/core';

const auth = inject(AuthService);
const signedIn = auth.isAuthenticated;
const login = () => auth.navigateToLogin('/books');
const logout = () => auth.logout();
```

在 setup 中获取服务，并为事件处理器保留引用。`isAuthenticated` 是 computed 状态，不是 Promise。`navigateToLogin(returnUrl?, queryParams?)` 启动当前策略，`login(LoginParams)` 则向本地策略提交凭据。`getAccessToken()` 供明确需要令牌的集成使用，普通生成服务或 RestService 请求已经经过认证拦截器，无需每个页面手工拼接令牌。

返回目标应是应用拥有的路由。Account PRO 的授权流程还包含租户和来源验证，应复用模块支持的流程，不要自行保存令牌响应后拼接跳转。

## 支持的本地凭据模式

responseType 不是 code 时选择本地策略，由 Account UI 收集凭据并调用后端。后端必须明确支持相应密码或自定义授权要求。这是宿主与后端的主动选择，不是 PKCE 配置失败时的后备路线。

LoginParams 包含用户名、密码，以及可选的记住登录、返回地址、二次验证提供者/代码、恢复码和强制改密挑战字段。`TwoFactorRequiredError` 携带第一步通过后的挑战，不代表已经建立会话。账户界面按后端能力协调发送与验证，自定义表单必须保留挑战状态，不能把挑战当作登录成功。除非需求就是实现该流程，否则优先复用模块界面。

## 刷新与重放请求

没有设置 skipAuthorization 时，OAuth 拦截器附加 bearer token。持有刷新令牌时，401 可以触发一次续期和一次重放，同一会话版本的并发 401 共享续期。退出、租户变化或新的会话切换会阻止旧响应提交到当前会话。

没有刷新令牌、认证错误过滤器已认领错误，或会话已变化时，不应续期。403 是授权失败，不由这套 401 机制修复。续期失败通常清理会话、刷新匿名配置并导航到登录。预期出现的 401 可以使用下文的认证错误过滤器；它对续期和会话的控制，与全局 HTTP 展示分别处理。

## 资料导航与退出

OAuth 默认的 NAVIGATE_TO_MANAGE_PROFILE 打开 `{issuer}/Account/Manage` 并携带返回地址。在 OAuth 之后注册 Account 配置会覆盖为本地资料路由，生成模板会根据模块选择明确注册。

Code 模式退出使用授权服务器的 end-session 和 postLogoutRedirectUri，本地模式清理本地会话，尝试撤销刷新和访问令牌，刷新匿名配置并返回 `/`；撤销失败不会恢复本地登录。公开退出操作还会清除当前身份与当前用户的列表偏好。不要用删除某一个浏览器存储键代替退出，否则会绕过同步，并在 Code 模式下跳过服务器会话结束。

## 预期的认证失败

AuthErrorFilterService 按 id 保存规则。add 替换相同 id 的规则，get、patch 和 remove 用于管理，run 在某个可执行规则认领失败时返回 true。认领的错误仍然拒绝给调用方，但不会触发该拦截器的续期或续期失败后的会话清理。

```ts
import {
  AuthErrorFilterService,
  inject,
  onServiceDestroy,
  provideAppInitializer,
} from '@lsw-abpvue/core';

export const expectedChallengeProvider = provideAppInitializer(() => {
  const filters = inject(AuthErrorFilterService);
  const id = 'MyApp.ExpectedChallenge';
  filters.add({
    id,
    executable: true,
    execute: error => error.status === 401 && error.error?.code === 'MyApp:ChallengeRequired',
  });
  onServiceDestroy(() => filters.remove(id));
});
```

只有后端明确返回示例中的应用自定义 code 时，才将这个 provider 放入根启动配置。保持条件精确；认领全部 401 会掩盖真实会话过期。认证过滤器不会抑制 RestService 的全局报告，也不会关闭其最终认证错误处理器。需要由调用方完全负责的交互，还应负责可见反馈，并采用 [HTTP 错误](/zh/core/http-errors) 中对应的请求报告策略。

## 验证后的会话切换与自定义授权

`loginUsingGrant(grantType, parameters, options?)` 在已经认证的情况下交换后端支持的自定义授权。Account PRO 在支持的账户流程中使用这项能力；它不是前端任意切换用户或租户的接口。集成会验证替代 token，并读取候选配置，之后才提交新会话。

AuthGrantOptions 可提供预期 tenant、应用内 redirectUrl 与明确的 allowedTenantOrigins。响应给出新租户 origin 时必须通过允许清单，本地返回路径必须保留在应用内部。并发切换或会话版本变化会被拒绝。Promise 返回 AuthGrantResult，在响应提供时包含 tenantDomain。必要的跨 origin 后续跳转由调用方负责，该方法不保证已经跳到了此 origin。

使用模块的完整流程，不要自行拼接 token 交换。`clearSession()` 专门清除本地身份并刷新匿名配置，不等同于授权服务器 end-session 退出。用户主动退出使用公开 logout 操作。

## 存储、标签页与租户身份

TokenStorage 默认使用浏览器存储，withTokenStorage(ReplacementToken) 选择其他宿主实现；内存实现会改变持久化与跨标签行为。

存储通知协调其他标签页的登录、退出。租户切换使其他租户签发的令牌失效，并重载有效配置；当前用户、权限从刷新后的服务读取。[平台服务](/zh/utilities/platform)说明自定义存储归属。

## 相关配置

[配置](/zh/guide/configuration)说明 API、issuer 地址，[部署](/zh/development/deployment)说明回调、CORS 注册，[HTTP 错误](/zh/core/http-errors)说明请求反馈。登录、回调和退出失败见[故障排查](/zh/guide/troubleshooting)。

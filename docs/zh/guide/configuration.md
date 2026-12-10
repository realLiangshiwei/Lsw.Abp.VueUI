# 环境配置与选项

环境描述宿主部署，包括后端地址、应用标识和认证配置，与后端按会话提供的应用配置不同。创建应用之前先解析环境，再传给 `provideAbpCore(withOptions({ environment }))`。

## 运行时配置模型

生成应用区分 src/env.ts 默认值、构建时 VITE_* 值和部署时 public/dynamic-env.json。运行时文件让同一份构建产物用于不同环境，其内容会交给浏览器，因此只能包含公开客户端配置。

```json
{
  "apis": {
    "default": { "url": "https://api.example.com" },
    "FileManagement": { "url": "https://files.example.com" }
  },
  "application": { "name": "BookStore", "baseUrl": "https://app.example.com" },
  "production": true,
  "oAuthConfig": {
    "issuer": "https://auth.example.com",
    "clientId": "BookStore_App",
    "responseType": "code",
    "scope": "offline_access BookStore",
    "redirectUri": "https://app.example.com",
    "postLogoutRedirectUri": "https://app.example.com",
    "silentRefreshRedirectUri": "https://app.example.com/silent-renew.html"
  }
}
```

API 地址和 issuer 有意分离：单宿主可以相同，分层方案则分别指向 API 与身份服务器。application.baseUrl 描述前端，不是这两个后端地址。

## 读取与合并顺序

加载器按由低到高的优先级深合并：框架默认值、defaults、识别的环境变量，以及一份有效部署响应。先读 /dynamic-env.json，只有不可用或无效时才读 /getEnvConfig，不会把两份远程响应同时合并。

```ts
import { loadRuntimeConfig } from '@lsw-abpvue/core';

const environment = await loadRuntimeConfig({
  url: '/dynamic-env.json',
  fallbackUrl: '/getEnvConfig',
  defaults: {
    application: { name: 'BookStore' },
    production: false,
    apis: { default: { url: 'https://localhost:44300' } },
  },
});
```

加载器只映射 VITE_API_URL、VITE_AUTH_URL、VITE_APP_URL，分别填默认 API、issuer 和前端 baseUrl，不会自动构造全部回调地址。非对象响应、JSON 解析失败或非成功状态会使该来源被忽略，因此 SPA 返回 status 200 的 index.html 也不是有效配置文件。

## 地址与具名 API

| 字段 | 使用者 |
| --- | --- |
| apis.default.url | 没有匹配具名 API 的请求 |
| apis.&lt;name&gt;.url | 选择该远程服务的代理或 RestConfig |
| application.name | 应用品牌与默认浏览器标题后缀 |
| application.baseUrl | 前端位置及 URL 租户解析模板 |
| oAuthConfig.issuer | 浏览器身份服务器导航与协议配置 |
| redirectUri / postLogoutRedirectUri | 注册的 SPA 登录/退出目标 |
| silentRefreshRedirectUri | 静态 silent-renew 回调 URL |

名称必须精确匹配，例如 FileManagement，包名和 URL 前缀不会自动变成 API 名称。EnvironmentService.getApiUrl(name) 找不到该名称时回退默认地址，独立模块意外访问主宿主时应检查代理的远程服务名。

## Core 选项与默认行为

| withOptions 选项 | 默认值 | 用途 |
| --- | --- | --- |
| skipGetAppConfiguration | false | 宿主自行加载启动配置 |
| skipInitAuthService | false | 宿主自行初始化认证 |
| sendNullsAsQueryParam | false | 把显式 null 查询值序列化为 null |
| tenantKey | __tenant | 租户传输/查询键 |
| othersGroup | AbpUi::OthersGroup | 默认导航分组标签 |
| disableProjectNameInTitle | false | 有标题路由省略应用后缀 |
| uiLocalization | 未设置 | 可选文化 JSON 文件及其根路径 |

选项控制框架行为，环境中的任意其他属性由宿主负责。uiLocalization 控制文案输入，不启用后端语言。跳过选项要求替代初始化流程，不能只用来隐藏连接失败。

## 开发代理与生产地址

生成的 Vite 宿主把默认 API 改为同源开发路径，并代理协议后台端点。原 issuer 仍决定浏览器登录、退出跳转，具名 API 保留显式地址。这些转换属于生成的开发适配器，不在生产运行。

metadataUrl 和 metadataSeed 可以覆盖发现/后台端点，而不改变 issuer 的重定向身份。复用生成的适配器，不要把 issuer 一概替换为 localhost。生产部署应共同配置浏览器可达的 HTTPS、CORS、回调、SPA 路由和运行时 JSON 类型，见[部署](/zh/development/deployment)。

## 读取与替换生效环境

EnvironmentService.getEnvironment 返回当前环境，getEnvironment$ 返回计算引用。setState 替换环境，请求发送时解析 API 地址；已经取得选项或协议客户端的消费者继续使用原实例。

loadRuntimeConfig 接受 url、fallbackUrl、defaults、fetch、env。fetch 用于受控传输，额外配置源可扩展宿主加载器。

## 修改端口与租户地址

前端端口或子路径变化会影响运行时应用地址、显式 OAuth 回调、后端 CORS 和种子客户端注册。首次 CLI --port 可以一起配置生成值，事后只改 Vite 端口不能更新后端数据库。

域名租户在指定环境字段中使用 {0} 模板，解析器替换 API 字段、application.baseUrl、issuer 和 redirectUri，不会普遍替换任意 URL 或退出回调，应明确配置并检查。解析顺序见[多租户](/zh/core/multi-tenancy)。

## 查看合并环境

通过部署 JSON 与 EnvironmentService 值查看最终合并配置。[部署](/zh/development/deployment)说明缓存和基路径，[应用状态](/zh/concepts/state)说明后端会话值。

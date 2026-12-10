# 部署应用

生成前端是静态 SPA，API 与认证服务器拥有独立部署及公开地址。只有静态产物、运行时配置、路由基路径及认证注册一致，发布才算准备完成。

## 定义部署契约

构建前确定前端 URL 及可选子路径，记录后端实际播种的公开 API URL、认证 issuer、SPA client id、API scope。issuer 必须匹配认证服务器公开发现配置，内部服务地址不自动等于浏览器使用的 issuer。

浏览器应用没有 client secret。运行时 JSON 是公开文件，应放地址/选项，而不是秘密凭据。开发 Vite 代理及环境重写不是生产反向代理。

## 构建与晋级产物

在前端目录使用已提交锁文件运行：

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
```

把 dist 内容部署到静态宿主。构建时 VITE 值属于编译输入，部署的 dynamic-env.json 在启动时可覆盖受支持环境字段。可让同一兼容产物在环境间晋级，并提供各环境 JSON；修改 JSON 不会重写已编译资源基路径。

## 配置根路径部署

对于 https://app.example.com，把 dynamic-env.json 放在 index.html 旁边：

```json
{
  "production": true,
  "application": { "name": "BookStore", "baseUrl": "https://app.example.com" },
  "apis": { "default": { "url": "https://api.example.com" } },
  "oAuthConfig": {
    "issuer": "https://auth.example.com",
    "clientId": "BookStore_App",
    "scope": "offline_access BookStore",
    "responseType": "code",
    "redirectUri": "https://app.example.com",
    "postLogoutRedirectUri": "https://app.example.com",
    "silentRefreshRedirectUri": "https://app.example.com/silent-renew.html"
  }
}
```

使用真正播种的 client id 与 API scope。启动先尝试部署 JSON 及其配置后备，再保留内置/环境默认值。因此运行时文件缺失或无效，可能继续使用旧后备地址，而非停止启动；必须明确检查 JSON 响应及实际 API/发现请求。

下面完整 nginx 示例假定入口终止 HTTPS，静态服务监听 8080：

<<< ../../examples/deployment/root.nginx

按实际安装调整域名、文档根目录及 MIME include。若 nginx 自行终止 HTTPS，另行配置 TLS 监听与证书。业务路由回退 index.html，缺失资源与 JSON 返回 404，而非 SPA HTML；模块加载和运行时 JSON 解析都依赖这一区分。

## 统一前端子路径

对于 https://app.example.com/portal/，保留生成的 Vite 插件并把 base 设为 /portal/。用匹配 BASE_URL 的调用替换已有运行时加载与路由 provider：

```ts
import { loadRuntimeConfig } from '@lsw-abpvue/core';
import { provideAbpRouter, withRouterHistory } from '@lsw-abpvue/core/router';
import { createWebHistory } from 'vue-router';

const environment = await loadRuntimeConfig({
  url: `${import.meta.env.BASE_URL}dynamic-env.json`,
  defaults: defaultEnvironment,
});
const router = provideAbpRouter(routes, withRouterHistory(createWebHistory(import.meta.env.BASE_URL)));
```

保留已有 defaultEnvironment/routes 导入，把 environment 交给 Core，需要继续本地运行时保留开发环境转换。这是替换一个路由注册，不是新建第二个路由器。若部署使用自定义 fallbackUrl，也应明确对齐该端点。

运行时 JSON 使用完整公开前端基路径：

```json
{
  "production": true,
  "application": { "name": "BookStore", "baseUrl": "https://app.example.com/portal/" },
  "apis": { "default": { "url": "https://api.example.com" } },
  "oAuthConfig": {
    "issuer": "https://auth.example.com",
    "clientId": "BookStore_App",
    "scope": "offline_access BookStore",
    "responseType": "code",
    "redirectUri": "https://app.example.com/portal/",
    "postLogoutRedirectUri": "https://app.example.com/portal/",
    "silentRefreshRedirectUri": "https://app.example.com/portal/silent-renew.html"
  }
}
```

使用下面配置时，把构建内容复制到 /srv/www/portal/：

<<< ../../examples/deployment/subpath.nginx

文件系统和 URL 此时共用 portal 目录。品牌图片、公开文件链接及配置的 silent-renew 文档也必须使用部署子路径。回调和运行时文件不能落入另一应用的 SPA 回退规则。

## 同步 API 与认证设置

CORS 接受前端 origin，例如 https://app.example.com，不包含 /portal/。登录/退出重定向则是完整 URL，包含预期路径和尾部斜杠。应为真实 OpenIddict 客户端注册完全相同的 URL。更改 RootUrl 或 RedirectAllowedUrls 后，也要检查已初始化客户端的重定向记录。

改变播种 URL 后按方案正常操作流程运行 DbMigrator。若认证服务器独立，应同时对齐该宿主和 API。My account 可能使用本地 Account provider 或认证服务器目标，应独立于登录/退出验证。

## 设置与发布兼容的缓存策略

运行时 JSON 不应作为永久资源缓存。HTML 应重新验证，带指纹 Vite 资源可长期缓存。nginx 示例为 dynamic-env.json 使用 no-store，为 index.html 使用 no-cache，为 assets 使用 immutable。

CDN/反向代理策略应与这些响应一致。先发布新资源，再暴露引用它们的 index；旧 HTML 仍可能活动时保留旧哈希资源。应用初始化前加载失败时，检查旧 HTML 是否引用了已缺失的哈希资源。

## 验证每个部署边界

| 请求或操作 | 证据 |
| --- | --- |
| 直接业务路由及刷新 | 使用正确资源基路径加载 SPA |
| 运行时 JSON | 返回部署地址的 JSON，而非 index.html |
| 缺失资源 | 404，且没有 HTML 回退 |
| 认证发现 | 公开 issuer 与配置一致 |
| 登录与退出 | 使用完全相同的已注册返回 URL |
| 会话刷新 / My account | 恢复预期账户流程及策略 |
| 筛选、保存、全新 GET | API 验证与持久化仍兼容 |

检查失败阶段的浏览器请求与后端响应，逐一核对 API 地址、issuer 与基路径。

## 回滚兼容发布

保留已知可用产物及其运行时配置，恢复相互兼容的 HTML、资源、运行时值和后端契约。仅回滚 JSON 不能修复与已部署 API 不兼容的 DTO，静态前端回滚也不会撤销数据库迁移。

数据库回滚/迁移策略属于后端操作，应在晋级时优先保持契约向后兼容。回滚后重新执行边界检查。参见[配置](/zh/guide/configuration)、[认证](/zh/guide/authentication)、[测试](/zh/development/testing)、[故障排查](/zh/guide/troubleshooting)。

## 静默续期文件与注册

显式覆盖 silentRefreshRedirectUri，避免运行时深合并保留生成时的本地地址。将 silent-renew.html 作为真实静态 HTML 随应用发布，并在授权客户端注册它的完整回调 URL。该请求不能返回 SPA 首页。检查续期回调是否使用实际子路径，并在登录后单独测试静默续期。

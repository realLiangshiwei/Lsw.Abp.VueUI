# 多租户

多租户协调所选租户、环境地址与认证身份。MultiTenancyService 解析租户选择，会话状态记住选择，OAuth 防止复用其他租户签发的令牌。选择租户与管理租户是两项不同能力。

## 读取租户上下文

```ts
import { useMultiTenancy } from '@lsw-abpvue/core';

const tenancy = useMultiTenancy();
const enabled = tenancy.isEnabled;
const selected = tenancy.currentTenant;
const pinnedByDomain = tenancy.domainTenant;
const findByName = (name: string) => tenancy.setTenantByName(name);
```

isEnabled 来自生效配置，currentTenant 是会话选择，宿主模式可为 null。domainTenant 表示成功解析并固定会话的域名租户。这些属性均为 computed，后端配置中的 currentTenant 则确认该次响应使用的上下文，排查切换时应同时检查两层。

## 启动解析顺序

1. 恢复会话选择。
2. 从 application.baseUrl 的 {0} 模板及浏览器 URL 解析租户名。
3. 没有域名租户时，读取配置的查询键（默认 __tenant），把值作为租户 id。
4. URL 两种来源都未选择租户时，保留已有会话选择。
5. 在解析后的上下文初始化认证并读取配置。

域名按名称查找，查询参数按 id 查找。域名解析失败抛出 TenantNotFoundError 并停止该启动阶段，不会静默回退宿主。查询/手工查找不可用时可能返回 null，应作为查找结果处理，而不是已获授权的身份。

## 地址模板与域名固定

baseUrl 为 https://{0}.example.com，浏览器地址为 https://acme.example.com 时解析出 acme。查找前替换 API 字段、application.baseUrl、issuer、redirectUri，保证查找本身就能访问正确宿主；没有名称时从这些字段移除 {0}. 占位部分。

这不会创建 DNS、证书、租户记录或客户端回调，也不会改写所有退出/自定义地址，应显式配置。域名已固定会话时，不应提供与 URL 矛盾、声称能切走的选择器。

## 手工选择与宿主模式

setTenantByName、setTenantById 负责查找、更新会话选择并返回租户或 null，它们本身不登录该租户，也不保证所有生效配置已经加载。交互登录优先使用账户租户框，由它协调查找、令牌失效、刷新和导航。

选择宿主需要清除租户选择并使用宿主身份/配置，自定义选择器应明确协调这些步骤，不能直接改配置快照中的任意租户 id 作为捷径。

## 请求头、令牌与身份变化

框架请求在适用时增加租户键（通常 __tenant），除非该请求跳过框架头添加。请求头提供租户上下文，不负责授权；给租户 A 的令牌附加租户 B 请求头不会改变令牌身份。

认证集成使其他租户令牌失效并协调跨标签会话变化。页面还应清理与用户/租户相关的草稿并取消旧查询，自定义流程仍需生命周期检查，选择租户不会自动重新授权所有长任务。

## 管理与生效值

Tenant Management、SaaS 在宿主上下文管理租户记录。切换当前租户后刷新用户、租户、权限和有效设置、功能，再打开租户流程。Account Pro 提供成员与模拟登录流程。

## 相关配置

切换时对照 URL 租户、会话选择与刷新后的应用配置。[配置](/zh/guide/configuration)说明地址模板，[认证](/zh/guide/authentication)说明令牌切换，[故障排查](/zh/guide/troubleshooting)说明查询失败。

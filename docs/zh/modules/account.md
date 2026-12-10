# 账户

## 用途与界面 {#screens}

账户模块为 OSS ABP 后端提供登录、注册、找回密码和“我的账户”。资料页包含个人信息和修改密码页签。默认 Code + PKCE 流程中，登录会打开认证服务器；使用本地凭据模式的应用显示 Vue 登录表单。

<DocsImage src="/images/modules/account-profile.png" alt="我的账户个人信息页" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 创建项目时会接入选中的模块。手工新增时，先准备[共用宿主](./manual-integration)，安装下面的包，再把模块注册合入宿主。

```bash
pnpm add @lsw-abpvue/account
```

`provideManageProfileTabs()` 加入两个默认资料页签，账户配置放在 OAuth 之后，使“我的账户”打开本地资料页。

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideAccountConfig } from '@lsw-abpvue/account/config';
import { provideManageProfileTabs } from '@lsw-abpvue/account';

const providers = [provideAccountConfig(), provideManageProfileTabs()];
const routes = [
  lazyRoutes('/account', () =>
    import('@lsw-abpvue/account').then(module => module.createAccountRoutes()),
  ),
];
```

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
| --- | --- | --- |
| `/account/login` | `Account.LoginComponent` | 登录 |
| `/account/register` | `Account.RegisterComponent` | 注册 |
| `/account/forgot-password` | `Account.ForgotPasswordComponent` | 发送重置链接 |
| `/account/reset-password` | `Account.ResetPasswordComponent` | 从链接重置密码 |
| `/account/manage` | `Account.ManageProfileComponent` | 我的账户 |
| 个人信息页签 | `Account.PersonalSettingsComponent` | 资料字段 |
| 密码页签 | `Account.ChangePasswordComponent` | 修改本地密码 |

## 权限与配置 {#permissions-configuration}

公共页面按后端账户设置开放，“我的账户”要求登录。

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| 设置 | `Abp.Account.EnableLocalLogin` | 显示本地登录 |
| 设置 | `Abp.Account.IsSelfRegistrationEnabled` | 显示自行注册 |
| UI 选项 | `appName` | 邮件链接使用的后端应用名，默认 `Vue` |
| UI 选项 | `redirectUrl` | 本地登录成功目标，默认 `/` |
| UI 选项 | `twoFactorService` | 可选的后端登录挑战发送/验证适配器 |
| API 地址 | `apis.AbpAccount.url` | 账户 API 宿主，回退到默认 API |

## 常见定制 {#customizations}

使用 `createAccountRoutes(options)` 的 `editFormPropContributors` 定制 `Account.PersonalSettingsComponent`，记录类型为 `account-core/proxy` 的 `ProfileDto`。独立偏好可通过 `ManageProfileTabsService` 增加页签，完整例子见[资料面板](/zh/customization/profile-settings)。

商业账户的资料安全功能使用[账户 Pro](./account-pro)。

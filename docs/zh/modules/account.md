# 账户

## 用途与界面 {#screens}

账户模块支持登录、注册和找回密码。用户可以在 **My account** 中编辑个人信息、修改密码。

<DocsImage src="/images/modules/account-profile.png" alt="我的账户个人信息页" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

```bash
pnpm add @lsw-abpvue/account
```

在 OAuth 之后注册账户模块，让 **My account** 打开 Vue 资料页。`provideManageProfileTabs()` 添加**Personal info** 和 **Change password** 两个页签。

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

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
| --- | --- | --- |
| `/account/login` | `Account.LoginComponent` | 登录 |
| `/account/register` | `Account.RegisterComponent` | 注册 |
| `/account/forgot-password` | `Account.ForgotPasswordComponent` | 发送重置链接 |
| `/account/reset-password` | `Account.ResetPasswordComponent` | 从链接重置密码 |
| `/account/manage` | `Account.ManageProfileComponent` | 我的账户 |
| 个人信息页签 | `Account.PersonalSettingsComponent` | 资料字段 |
| 密码页签 | `Account.ChangePasswordComponent` | 修改本地密码 |

## 权限与配置 {#permissions-configuration}

后端账户设置决定哪些公共页面可用。访问 **My account** 需要登录。

默认的授权码流程（Code + PKCE）会将用户重定向到认证服务器。使用本地凭据时，应用会显示 Vue 登录表单。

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

需要双重验证或会话管理时，请使用[账户 Pro](./account-pro)。

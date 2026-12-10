# 账户 Pro

## 用途与界面 {#screens}

账户 Pro 提供商业账户页面、资料安全及管理员设置，用于替代 OSS Account 注册。

| 区域 | 提供的界面 |
| --- | --- |
| 登录 | 登录、注册、找回密码、邮箱确认及登录挑战 |
| 我的账户 | 个人信息、头像、密码、验证器、2FA |
| 账户流程 | 关联账户、委托、租户成员、模拟返回 |
| 个人历史 | 我的安全日志与会话 |
| 管理 | 常规、2FA、CAPTCHA、外部提供者、空闲会话及受支持的 Passkey/邮箱登录设置 |

<DocsImage src="/images/modules/account-pro-settings.png" alt="Account Pro 管理员设置" :width="1440" :height="1000" />

## 接入 {#integration}

在[共用宿主](./manual-integration)中安装。公共端和管理员端属于同一个 npm 包，下面完整注册包含公共账户路由与设置页。

```bash
pnpm add @lsw-abpvue/account-pro \
  @lsw-abpvue/account \
  @lsw-abpvue/setting-management \
  qrcode@1.5.4
```

<<< ../../examples/pro-account-registration.ts

| 接入范围 | 注册 |
| --- | --- |
| 仅公共账户 | `provideAccountProConfig(...)` + `createAccountProRoutes(...)` |
| 仅管理员设置 | `provideSettingManagementConfig()` + `provideAccountProAdminConfig()` + settings route |
| 两者同时 | 使用上面完整示例，共用已有设置注册 |

公共配置会安装 Pro 资料页签。Code + PKCE 模式由认证服务器处理登录，本地凭据模式使用 Vue 挑战页面。

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
| --- | --- | --- |
| `/account/login` | `Account.LoginComponent` | 登录 |
| `/account/register` | `Account.RegisterComponent` | 注册 |
| `/account/forgot-password` | `Account.ForgotPasswordComponent` | 找回邮件 |
| `/account/reset-password` | `Account.ResetPasswordComponent` | 重置密码 |
| `/account/email-confirmation` | `Account.EmailConfirmationComponent` | 邮箱确认 |
| `/account/send-security-code` | `Account.SendSecurityCode` | 2FA 挑战 |
| `/account/login-with-recovery-code` | `Account.LoginWithRecoveryCodeComponent` | 恢复码 |
| `/account/change-password` | `Account.RefreshPasswordComponent` | 要求修改密码 |
| `/account/confirm-user` | `Account.ConfirmUser` | 账户确认 |
| `/account/link-logged` | `Account.LinkLogged` | 关联登录继续 |
| `/account/manage` | `Account.ManageProfileComponent` | 资料页签 |
| `/account/security-logs` | `Account.MySecurityLogs` | 个人安全日志 |
| `/account/sessions` | `Account.Sessions` | 个人会话 |
| `/account/workflows` | — | 直接工作流路由 |
| `/account/invite` (alias `/account/invitation`) | — | 邀请路由 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `AbpAccount.SettingManagement` | 管理员账户设置 |

个人资料、日志及会话要求登录。`multiTenancy.userSharingStrategy === 1` 的租户隐藏管理员账户分类；租户 CAPTCHA/外部提供者控件按后端返回能力显示。

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| 功能 | `Identity.TwoFactor` | `Optional` 时开放符合条件的个人 2FA 控件 |
| 设置 | `Abp.Identity.TwoFactor.Behaviour` | 个人验证器/2FA 页签要求 `Optional` |
| 设置 | `Abp.Identity.TwoFactor.UsersCanChange` | 要求 true，且资料允许启用 2FA |
| 设置 | `Abp.Account.Idle.Enabled` / `Abp.Account.Idle.IdleTimeoutMinutes` / `Abp.Account.Idle.CountdownSeconds` | 空闲提示开关、超时及倒计时 |
| API 地址 | `apis.AbpAccountPublic.url` / `apis.AbpAccountAdmin.url` | 公共端与管理员端 API 宿主 |

### 启动选项

| 选项 | 默认 / 用法 |
| --- | --- |
| `appName` | `Vue`，设置为邮件回调使用的后端 AppUrlOptions 应用 |
| `redirectUrl` | 本地登录默认 `/`，应用 returnUrl 可优先 |
| `hostOrigin` / `tenantOrigins` | 未设置，指定宿主前端 origin 与租户 ID → origin 映射 |
| `trustedOrigins` | 空，允许关联账户交接的精确 origin |
| `linkReturnPath` | `/account/workflows`，本地返回路径 |

## 常见定制 {#customizations}

### 资料与日志定制

| 目标 | 支持的贡献 |
| --- | --- |
| `Account.PersonalSettingsComponent` | 编辑字段（`ProfileDto`） |
| `Account.MySecurityLogs` | 列、行操作、工具栏（`IdentitySecurityLogDto`） |

将 `AccountProConfigOptions` 传给 `createAccountProRoutes(options)`。`personelInfoEntityPropContributors` 是个人编辑字段的兼容别名。通过 `ManageProfileTabsService` 与 `AccountProProfileTabs` 组合新资料页签，外部账户默认隐藏密码页签。

### 关联账户来源

用下面提供者替换现有公共配置调用，并替换租户 GUID、前端 origin 与后端应用名。

<<< ../../examples/pro-account-origins.ts

### 自定义本地登录页

`AccountAuthFlowService` 提供 `login`、`verify`、`recover`、`changePassword`、`clear` 及计算属性 `challenge`。受识别挑战保留十分钟，身份/租户变化时清除。下面适配器把步骤映射到已有页面；在 setup 调用，方法返回路径时再导航。继续方法返回 undefined 且无有效会话时，重新开始登录。

<<< ../../examples/pro-account-challenges.ts

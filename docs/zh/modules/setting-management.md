# 设置管理

## 用途与界面 {#screens}

设置管理按分类组织管理设置，默认提供邮件、账户、时区；已安装模块可以加入 Chat、SaaS、CMS Pro 等分类。分类切换时保留已打开面板。

| 分类 | 界面 |
| --- | --- |
| 邮件 | SMTP 值、测试邮件 |
| 账户 | OSS 本地登录/自行注册值，商业编辑器由账户 Pro 提供 |
| 时区 | UTC 时钟后端的时区选择 |

<DocsImage src="/images/modules/settings-email.png" alt="设置管理中的邮件设置" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 创建项目时会接入选中的模块。手工新增时，先准备[共用宿主](./manual-integration)，安装下面的包，再把模块注册合入宿主。

```bash
pnpm add @lsw-abpvue/setting-management
```

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideSettingManagementConfig } from '@lsw-abpvue/setting-management/config';

const providers = [provideSettingManagementConfig()];
const routes = [
  lazyRoutes('/setting-management', () =>
    import('@lsw-abpvue/setting-management').then(module => module.createSettingManagementRoutes()),
  ),
];
```

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
| --- | --- | --- |
| `/setting-management` | `SettingManagement.SettingManagementComponent` | 分类树与当前面板 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `SettingManagement.Emailing` | 邮件分类 |
| `SettingManagement.Emailing.Test` | 发送测试邮件 |
| `SettingManagement.TimeZone` | 时区分类 |
| `AbpAccount.SettingManagement` | 可编辑商业账户设置 |

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| 功能 | `SettingManagement.Enable` | 设置菜单要求 true 且有可见分类，缺值为 false |
| 功能 | `SettingManagement.AllowChangingEmailSettings` | 租户编辑邮件要求 true，宿主不受此项限制 |
| 后端时钟 | `clock.kind` | 为 `Utc` 时显示时区分类 |

OSS 账户分类只读；在设置管理之后加入[账户 Pro 管理员配置](./account-pro#integration)可使用相应编辑器。

## 常见定制 {#customizations}

通过 `/config` 的 `SettingTabsService` 增加分类，`name` 标识分类，`order`、`parentName`、`requiredPolicy`、`visible` 控制位置和可用性。

自定义面板可注册 `useSettingDraft(() => form.dirty)` 和 `useSettingTabRefresh(...)`；后者跳过首次激活，因此保留初始读取。[设置面板](/zh/customization/profile-settings)提供完整 Printing 面板及注册。

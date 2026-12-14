# 设置管理

## 用途与界面 {#screens}

管理员可以在设置页配置邮件、查看账户设置和选择时区。聊天、SaaS 和 CMS Kit Pro 等模块也可以添加自己的设置分类。

| 分类 | 界面 |
| --- | --- |
| 邮件 | SMTP 值、测试邮件 |
| 账户 | 查看本地登录和自行注册设置，账户 Pro 支持编辑 |
| 时区 | UTC 时钟后端的时区选择 |

<DocsImage src="/images/modules/settings-email.png" alt="设置管理中的邮件设置" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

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

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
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

开源账户模块的设置只读。要编辑账户设置，请在设置管理之后注册[账户 Pro 管理员配置](./account-pro#integration)。

## 常见定制 {#customizations}

通过 `/config` 的 `SettingTabsService` 增加分类，`name` 标识分类，`order`、`parentName`、`requiredPolicy`、`visible` 控制位置和可用性。

切换分类时，已打开的面板会保留。自定义面板可注册 `useSettingDraft(() => form.dirty)` 和 `useSettingTabRefresh(...)`。后者会跳过首次激活，因此面板仍需自行加载初始数据。完整示例见[设置面板](/zh/customization/profile-settings)中的 Printing 面板及其注册方式。

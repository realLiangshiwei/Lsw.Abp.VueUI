# 功能管理

## 用途与界面 {#screens}

功能管理提供一个共用对话框，用于配置租户、版本或宿主的功能。后端的功能定义决定界面显示开关、下拉列表、文本框还是数字输入框。

<DocsImage src="/images/modules/tenant-features.png" alt="选中租户的功能值" :width="1440" :height="1000" />

## 接入 {#integration}

在[已有应用](./manual-integration)中安装以下依赖，导入 `AbpFeatureManagement`，用 `v-model:visible` 控制对话框的显示。下面的示例编辑所选租户的功能。

```bash
pnpm add @lsw-abpvue/feature-management \
  @lsw-abpvue/setting-management
```

```vue
<AbpFeatureManagement v-model:visible="open" provider-name="T" :provider-key="tenant.id" />
```

要在宿主设置中显示功能分类，请保留设置路由，并在 `provideSettingManagementConfig()` 之后注册 `provideFeatureManagementConfig()`。

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
| --- | --- | --- |
| 租户 / 版本对话框 | `FeatureManagement.FeatureManagementComponent` | 由模块页面打开 |
| `/setting-management` | — | 贡献的宿主功能分类 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `AbpTenantManagement.Tenants.ManageFeatures` | 开源租户管理模块的功能设置 |
| `Saas.Tenants.ManageFeatures` | SaaS 租户功能 |
| `Saas.Editions.ManageFeatures` | 版本功能 |
| `FeatureManagement.ManageHostFeatures` | 宿主设置分类 |

| 作用域 | `providerName` | `providerKey` |
| --- | --- | --- |
| 租户 | `T` | 租户 ID |
| 版本 | `E` | 版本 ID |
| 宿主设置分类 | `T` | 省略，使用当前宿主上下文 |

打开子开关时，上级开关会一并打开。关闭父开关时，下级开关会一并关闭。保存时只提交改动的值，验证失败后保留输入。

## 常见定制 {#customizations}

在打开对话框的页面指定提供者和标题。要替换整个对话框，请使用上方的组件键。

读取当前会话的功能值见[设置与功能](/zh/core/settings-features)。

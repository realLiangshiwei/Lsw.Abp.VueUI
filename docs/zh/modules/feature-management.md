# 功能管理

## 用途与界面 {#screens}

功能管理提供租户、版本和宿主设置使用的功能值对话框。后端定义决定使用开关、选项或文本/数字输入。开启子开关会同时开启上级开关，关闭父开关会同时关闭下级开关。

<DocsImage src="/images/modules/tenant-features.png" alt="选中租户的功能值" :width="1440" :height="1000" />

## 接入 {#integration}

在[共用宿主](./manual-integration)中安装包，导入 `AbpFeatureManagement` 并绑定可见状态。示例编辑选中租户。

```bash
pnpm add @lsw-abpvue/feature-management \
  @lsw-abpvue/setting-management
```

```vue
<AbpFeatureManagement v-model:visible="open" provider-name="T" :provider-key="tenant.id" />
```

宿主设置分类通过 `provideFeatureManagementConfig()` 注册，位于 `provideSettingManagementConfig()` 之后，并保留设置路由。

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
| --- | --- | --- |
| 租户 / 版本对话框 | `FeatureManagement.FeatureManagementComponent` | 由模块页面打开 |
| `/setting-management` | — | 贡献的宿主功能分类 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `AbpTenantManagement.Tenants.ManageFeatures` | OSS 租户功能 |
| `Saas.Tenants.ManageFeatures` | SaaS 租户功能 |
| `Saas.Editions.ManageFeatures` | 版本功能 |
| `FeatureManagement.ManageHostFeatures` | 宿主设置分类 |

| 作用域 | `providerName` | `providerKey` |
| --- | --- | --- |
| 租户 | `T` | 租户 ID |
| 版本 | `E` | 版本 ID |
| 宿主设置分类 | `T` | 省略，使用当前宿主上下文 |

## 常见定制 {#customizations}

通过调用页指定提供者与标题，完整替换对话框使用组件 key。编辑器提交变更值，验证错误后保留输入。读取当前会话功能值见[设置与功能](/zh/core/settings-features)。

# 添加资料与设置页签

在“我的账户”添加 Contact 面板，在“设置”添加 Printing 分类。每个面板都是注册到宿主的普通 Vue 组件。

## 效果

<DocsImage src="/images/customization/profile-tab.png" alt="自定义 Contact 资料页签" :width="1440" :height="1000" />

## 1. 创建资料面板

保存为 src/components/ContactProfileTab.vue，通过 Account 资料 API 编辑 phoneNumber，并将返回资料写入 ManageProfileStateService。

<<< ../../examples/ContactProfileTab.vue

## 2. 创建设置面板

安装[教学后端](/zh/development/example-backend)的 PrintingSettingsAppService，再保存为 src/components/PrintingTab.vue，按用户保存 1–20 的 copies。

<<< ../../examples/PrintingTab.vue

## 3. 注册两个面板

保存为 src/custom-tabs.ts，调整组件导入，将 customTabs 放在模块和默认页签提供者之后。保留已有账户、设置路由；OSS Account 保留 provideManageProfileTabs，Account Pro 注册自身默认项。增加 BookStore::Contact、Printing。

<<< ../../examples/custom-tabs.ts

## 页签选项与刷新

name 是稳定 key，text 是标签，order 排同级，parentName 为设置分组；requiredPolicy、visible、invisible 控制可用性。通过 patch(name, changes)、remove([name]) 更新注册表。

本地资料宿主重新挂载所选面板；设置通过 KeepAlive 缓存面板。在 PrintingTab 加入以下钩子，跟踪 dirty 并在返回时刷新干净面板：

```ts
import { useSettingDraft, useSettingTabRefresh } from '@lsw-abpvue/setting-management/config';

useSettingDraft(() => form.dirty);
useSettingTabRefresh(() => {
  if (!form.dirty) return load();
});
```

ManageProfileTabsService 服务 `/account/manage`，SettingTabsService 服务 `/setting-management`，Account config 提供者决定本地“我的账户”目的地。

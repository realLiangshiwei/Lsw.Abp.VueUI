# 全局功能

全局功能描述后端方案启用的能力。模块使用多种条件时，将它与租户功能、权限一起读取。

## 已启用集合

来源是 application-configuration.globalFeatures.enabledFeatures。FeatureService.isGlobalEnabled(name) 返回 `ComputedRef<boolean>`，检查名称是否精确属于该集合，不额外请求功能端点，不转换配额，也不查询权限。未知或缺失名称为 false。

功能名是后端标识，不是本地化 key。相关业务的全局与租户功能不一定同名，不能自行假定。

## 读取独立条件

```ts
import { computed } from 'vue';
import { useFeature, usePermission } from '@lsw-abpvue/core';

const features = useFeature();
const permission = usePermission();
const subsystem = features.isGlobalEnabled('BookStore.PrintingSystem');
const enabled = features.isEnabled('BookStore.Printing');
const canPrint = computed(() => subsystem.value && enabled.value &&
  permission.isGranted('BookStore.Books.Print'));
```

以上名称是需要后端定义的示例，控件可绑定 v-if="canPrint"，贡献者可在 visible/executable 条件中读取同样状态。三个条件分别回答方案是否提供、租户是否启用、用户是否授权，只添加后端契约真正要求的条件。

## 模块激活与访问

模块提供者可将全局功能条件应用到菜单、路由、设置页签与宿主。全局功能放在对应谓词、守卫中检查，requiredPolicy 保留权限表达式，名称与后端定义一致。

## 变化、刷新与管理

后端方案控制全局启用。修改后刷新应用配置，使计算值更新，并关闭能力已消失的流程。Feature Management 编辑租户、版本值，全局功能配置属于后端模块。

对应租户和模块契约见[设置与功能](/zh/core/settings-features)及[模块目录](/zh/modules/)。

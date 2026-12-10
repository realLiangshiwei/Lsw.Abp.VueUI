# 设置与功能

设置描述生效偏好与配置，功能描述能力和配额。读取服务消费当前应用配置并响应式更新，不负责定义后端值、选择管理作用域或持久化修改。

## 选择正确机制

| 问题 | 机制 | 示例 |
| --- | --- | --- |
| 哪个偏好值生效？ | 设置 | 默认语言、时区 |
| 租户能力是否开启？ | 布尔功能 | 启用打印 |
| 配额是多少？ | 字符串/数字功能 | 打印配额 |
| 整个方案是否包含能力？ | 全局功能 | 可选后端子系统 |
| 用户是否可以执行操作？ | 策略 | 打印书籍 |

这些条件可以组合，但不是同义词。后端设置提供者可解析默认、宿主、租户或用户值，前端读取最终结果，不根据角色或租户名自行猜测继承关系。

## 响应式读取

```ts
import { computed } from 'vue';
import { useFeature, useSetting } from '@lsw-abpvue/core';

const settings = useSetting();
const features = useFeature();
const language = settings.get('Abp.Localization.DefaultLanguage');
const enabled = features.isEnabled('BookStore.Printing');
const rawQuota = features.get('BookStore.PrintingQuota');
const quota = computed(() => {
  if (rawQuota.value === undefined) return undefined;
  const value = Number(rawQuota.value);
  return Number.isFinite(value) ? value : undefined;
});
```

BookStore 示例名称要求后端存在相应定义。每次读取返回 ComputedRef，应保留引用或继续派生 computed。配置刷新后已有读取会更新，不需要创建另一服务实例。

## 读取契约

| API | 结果与含义 |
| --- | --- |
| SettingService.get(name) | 生效字符串或 undefined |
| SettingService.getBoolean(name) | 忽略大小写的 true 字符串为 true，其余 false |
| SettingService.getAll(keyword?) | 键值对象，可按区分大小写的键子串筛选 |
| FeatureService.get(name) | 生效功能字符串或 undefined |
| FeatureService.isEnabled(name) | 同样按布尔字符串转换 |
| FeatureService.isGlobalEnabled(name) | 是否属于全局已启用功能集合 |

返回值都是 computed 引用。Key 区分大小写，与显示标签无关。缺失字符串保持 undefined，缺失布尔检查为 false。

## 布尔、配额与继承默认值

不要用 JavaScript Boolean(raw) 判断后端布尔字符串，字符串 false 本身仍为真值。配额字符串 0 是真实值，与缺失不同。按后端定义验证数字转换、单位和无限制特殊值，通用服务无法替业务选择这些语义。

宿主管理员编辑租户 A 时，应读取租户 A 的管理 API/定义值，不能使用 SettingService/FeatureService 返回的宿主生效值。生效值读取与管理 DTO 对应不同上下文。

## 组合能力与授权

使用 computed 组合所需功能与 PermissionService.isGranted(policy)。数值配额与操作要求比较，后端能力使用全局功能时再加入该条件。菜单、操作和路由可用性使用一致条件。

## 通过正确 API 保存

受支持的管理操作使用 Setting Management、Feature Management，自定义设置使用生成的业务服务。读取服务有意不提供通用 set，保存可能要求提供者/作用域、定义元数据、校验和后端持久化操作。

改变当前会话的生效值后等待 ConfigStateService.refreshAppState()。编辑另一个作用域可能不会改变当前宿主配置，这是正常结果。重置通常移除覆盖，让继承重新生效，而不是把当前默认值永久复制成覆盖。

## 定义作用域与刷新

在页面相同用户、租户下读取有效值，保存该作用域后等待配置刷新。定义可见性与提供者继承决定哪些值到达客户端，另见[全局功能](/zh/core/global-features)和[状态](/zh/concepts/state)。

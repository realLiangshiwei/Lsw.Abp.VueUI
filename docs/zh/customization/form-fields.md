<script setup>
import Example from '../../examples/CustomizationFieldsExample.vue';
</script>

# 添加或定制表单字段

配置模块创建、编辑表单中的字段。示例覆盖后端附加属性，并添加可复用的大写输入控件。

## 效果

<DocsClip src="/media/customization/form-field.webm" poster="/images/customization/form-field.png" label="输入员工代码、自动转大写并保存 extraProperties" :width="960" :height="620" />

本地示例输入 `abp-vue` 后显示 `ABP-VUE`，点击 Save locally 查看生成的 `extraProperties`。

## 1. 配置后端属性

先按[对象扩展](./object-extensions)定义 SocialSecurityNumber 及存储，再将下面的贡献保存为 src/user-form-fields.ts，替换同名自动映射并设置必填、长度规则。

<<< ../../examples/user-form-fields.ts

## 2. 应用创建与编辑选项

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { userFormFields } from './user-form-fields';

const identityRoute = lazyRoutes('/identity', () =>
  import('@lsw-abpvue/identity').then(module => module.createIdentityRoutes(userFormFields)),
);
```

替换原 Identity 路由并保留 provideIdentityConfig。创建和编辑使用独立映射，示例在两者注册相应回调。

## 3. 提供自定义控件

将 EmployeeCode 声明为可选后端字符串扩展。控件保存为 src/components/CustomCodeInput.vue，贡献者保存为 src/custom-user-control.ts，并调整组件导入。增加 BookStore::EmployeeCode。

<<< ../../examples/CustomCodeInput.vue

<<< ../../examples/custom-user-control.ts

合并两组贡献者，继续保留 SocialSecurityNumber 字段。保存为 src/combined-user-form-fields.ts：

<<< ../../examples/combined-user-form-fields.ts

在 routes.ts 从 './combined-user-form-fields' 导入 combinedUserFormFields，替换传给 createIdentityRoutes 的 userFormFields。创建和编辑两个 map 都要合并数组；直接展开两个选项对象会覆盖整个 map。

组件接收 modelValue/prop/record/disabled/readonly，发出 update:modelValue。本地 field-{name} 插槽则接收 prop/control，绑定 control.value。

## 字段选项

| 选项 | 含义 |
| --- | --- |
| name / type | 控件标识与默认呈现 |
| isExtra | 写入 extraProperties |
| defaultValue | 已有值为 null、undefined 时的初值 |
| validators | 同步表单规则 |
| options / group | 选项与分组 |
| visible / permission | 呈现条件 |
| disabled / readonly | 编辑状态 |
| component | 可复用控件呈现 |

record 谓词读取提供的记录；依赖编辑值的条件应读当前控件或模块 form-values token，条件必填也写入校验器。toRequestBody 将已编辑附加值与已加载值合并，详见[表单状态](/zh/utilities/forms)。

## 本地体验

<ClientOnly><DocsDemo :example="Example" note="使用同一贡献者和组件 API 的本地数据演示。" /></ClientOnly>

<details>
<summary>本地演示完整源码</summary>

<<< ../../examples/CustomizationFieldsExample.vue

</details>

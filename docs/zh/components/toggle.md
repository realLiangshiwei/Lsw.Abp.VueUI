<script setup>
import Example from "../../examples/ToggleExample.vue";
</script>

# AbpToggle

使用复选框、开关或单选按钮输入选项。

## 体验组件

切换 **Allow borrowing** 和 **Accept the terms**，再修改 **Delivery**。前两个控件返回布尔值，单选组返回选中项的值。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/ToggleExample.vue

:::

## 选项与标签

`variant` 默认为 `checkbox`，还可以使用 `switch` 或 `radio`。传入本地化后的 `label`，或用 `aria-label` 提供名称。为单选组设置能说明用途的组名。

`indeterminate` 只表示部分选中的外观，已选记录的 ID 仍由页面维护。用 `disabled`、`readonly` 控制编辑状态，`invalid` 标记错误。

要求用户必须勾选时，使用明确检查值为 `true` 的校验器。`Validators.required` 会接受布尔值 `false`。详见[表单校验](/zh/utilities/forms)。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpToggle.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称              | 类型                                             | 必填 | 默认值       |
| ----------------- | ------------------------------------------------ | ---- | ------------ |
| `modelValue`      | `boolean \| AbpOptionValue \| undefined`         | 否   | —            |
| `variant`         | `'checkbox' \| 'switch' \| 'radio' \| undefined` | 否   | `'checkbox'` |
| `label`           | `string \| undefined`                            | 否   | —            |
| `options`         | `readonly AbpOption[] \| undefined`              | 否   | —            |
| `disabled`        | `boolean \| undefined`                           | 否   | —            |
| `readonly`        | `boolean \| undefined`                           | 否   | —            |
| `invalid`         | `boolean \| undefined`                           | 否   | —            |
| `indeterminate`   | `boolean \| undefined`                           | 否   | —            |
| `id`              | `string \| undefined`                            | 否   | —            |
| `name`            | `string \| undefined`                            | 否   | —            |
| `ariaDescribedby` | `string \| undefined`                            | 否   | —            |
| `ariaLabel`       | `string \| undefined`                            | 否   | —            |
| `ariaLabelledby`  | `string \| undefined`                            | 否   | —            |
| `ariaControls`    | `string \| undefined`                            | 否   | —            |

### Events

| 名称                | 参数                                 |
| ------------------- | ------------------------------------ |
| `update:modelValue` | `[value: boolean \| AbpOptionValue]` |

### Slots

没有命名插槽。

<!-- component-contract:end -->

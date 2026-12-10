<script setup>
import Example from "../../examples/ToggleExample.vue";
</script>

# AbpToggle

复选框用于包含或接受，开关用于设置，单选用于少量互斥选择。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/ToggleExample.vue

复选框和开关更新布尔值，单选更新所选项值。

## 值与标签

默认 variant 为 checkbox。提供 label 或 aria-label，单选组需要有意义的组名称；标签是已本地化文本。indeterminate 表达部分选中外观，实际 id 集合由页面持有。

用 disabled、readonly 表达编辑状态，invalid 表达字段错误。必须接受的复选框使用要求 true 的校验器，Validators.required 接受已定义的 false，见[校验](/zh/utilities/forms)。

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

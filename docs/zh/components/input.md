<script setup>
import Example from "../../examples/InputExample.vue";
</script>

# AbpInput

输入文本、数字、密码或多行内容。

## 体验组件

修改并清空 **Copies**，观察数字绑定值的变化。其他字段展示了长度限制、密码显示和多行输入。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/InputExample.vue

:::

## 输入类型与绑定值

| `type`         | 绑定值                | 常用选项                            |
| -------------- | --------------------- | ----------------------------------- |
| `text`（默认） | 字符串                | `maxlength` 限制长度                |
| `number`       | 数字，清空后为 `null` | `min`、`max`、`step` 控制范围和步长 |
| `password`     | 字符串                | `revealable` 允许显示密码           |
| `textarea`     | 字符串                | `rows` 设置可见行数                 |

配合 [FormField](./form-field) 使用时，将插槽中的 `id`、`describedBy` 和 `invalid` 传给输入框。将值绑定到 `control.value`，按需在 `blur` 时标记字段已被访问。提交规则见[表单校验](/zh/utilities/forms)。

`readonly` 允许查看和复制，`disabled` 禁用交互。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpInput.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称              | 类型                                    | 必填 | 默认值   |
| ----------------- | --------------------------------------- | ---- | -------- |
| `modelValue`      | `string \| number \| null \| undefined` | 否   | —        |
| `type`            | `AbpInputType \| undefined`             | 否   | `'text'` |
| `placeholder`     | `string \| undefined`                   | 否   | —        |
| `disabled`        | `boolean \| undefined`                  | 否   | —        |
| `readonly`        | `boolean \| undefined`                  | 否   | —        |
| `invalid`         | `boolean \| undefined`                  | 否   | —        |
| `id`              | `string \| undefined`                   | 否   | —        |
| `name`            | `string \| undefined`                   | 否   | —        |
| `autocomplete`    | `string \| undefined`                   | 否   | —        |
| `rows`            | `number \| undefined`                   | 否   | `3`      |
| `min`             | `number \| undefined`                   | 否   | —        |
| `max`             | `number \| undefined`                   | 否   | —        |
| `step`            | `number \| undefined`                   | 否   | —        |
| `maxlength`       | `number \| undefined`                   | 否   | —        |
| `revealable`      | `boolean \| undefined`                  | 否   | —        |
| `ariaDescribedby` | `string \| undefined`                   | 否   | —        |
| `ariaLabel`       | `string \| undefined`                   | 否   | —        |

### Events

| 名称                | 参数                                |
| ------------------- | ----------------------------------- |
| `update:modelValue` | `[value: string \| number \| null]` |
| `blur`              | `[event: FocusEvent]`               |
| `focus`             | `[event: FocusEvent]`               |

### Slots

没有命名插槽。

<!-- component-contract:end -->

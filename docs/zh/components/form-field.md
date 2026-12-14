<script setup>
import Example from "../../examples/ValidationExample.vue";
</script>

# AbpFormField

将输入控件与标签、提示和校验消息关联起来。

## 体验组件

留空邮箱并提交，修正邮箱后点击 **Reset**。观察字段提示何时出现和消失。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/ValidationExample.vue

:::

## 绑定输入控件

将默认插槽的 `id`、`describedBy` 和 `invalid` 分别绑定到输入控件的 `id`、`aria-describedby` 和 `invalid`。可以用 `for` 指定固定的 ID，也可以使用自动生成的 ID。禁用字段时，请在输入控件上绑定 `disabled`。

`required` 显示必填标记。表单负责校验，并决定在触碰字段或提交后何时将本地化错误传给 `errors`。通过 `label`、`hint` 和 `errors` 插槽定制各区域。[服务端校验](/zh/utilities/forms)介绍如何将后端错误关联到字段，并在表单中显示无法匹配的错误。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpFormField.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称       | 类型                             | 必填 | 默认值     |
| ---------- | -------------------------------- | ---- | ---------- |
| `label`    | `string \| undefined`            | 否   | —          |
| `for`      | `string \| undefined`            | 否   | —          |
| `required` | `boolean \| undefined`           | 否   | —          |
| `hint`     | `string \| undefined`            | 否   | —          |
| `errors`   | `readonly string[] \| undefined` | 否   | `() => []` |
| `disabled` | `boolean \| undefined`           | 否   | —          |

### Events

没有声明组件专有事件。

### Slots

| 名称      | 上下文                                                |
| --------- | ----------------------------------------------------- |
| `default` | `(context: AbpFormFieldContext) => unknown`           |
| `label`   | `() => unknown`                                       |
| `hint`    | `() => unknown`                                       |
| `errors`  | `(context: { errors: readonly string[] }) => unknown` |

<!-- component-contract:end -->

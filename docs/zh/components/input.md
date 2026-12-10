<script setup>
import Example from "../../examples/InputExample.vue";
</script>

# AbpInput

将 AbpInput 绑定到文本、数字、密码或多行值。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/InputExample.vue

修改、清空 Copies 可查看数字模型，其他字段演示长度限制、密码显示与多行输入。

## 模型与字段绑定

文本和 textarea 发出字符串，number 发出数字，清空时为 null。type 默认 text，rows 控制多行高度，password 配合 revealable 增加显示操作。

配合 AbpFormField 时转发插槽的 id、describedBy、invalid；绑定 control.value，需要时在 blur 标记 touched。min、max、step、maxlength 配置原生编辑，[表单校验器](/zh/utilities/forms)表达提交规则。readonly 用于可查看值，disabled 用于暂不可用交互。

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

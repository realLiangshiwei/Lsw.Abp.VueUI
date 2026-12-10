<script setup>
import Example from "../../examples/ValidationExample.vue";
</script>

# AbpFormField

将控件连接到标签、提示和校验消息。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/ValidationExample.vue

提交空邮箱，修正后点击 Reset。表单持有值和校验，字段展示消息。

## 连接默认插槽

把默认插槽的 id、describedBy、invalid 转发到输入控件。用 for 指定固定 id，或使用生成 id。required 显示标记，errors 接收本地化字符串，由调用者决定何时传入 touched 或提交后的错误。

label、hint、errors 插槽可定制相应区域，子控件显式绑定 disabled。[服务端校验](/zh/utilities/forms)将后端成员错误映射到字段，未匹配错误放在表单层。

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

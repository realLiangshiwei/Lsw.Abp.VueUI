<script setup>
import Example from "../../examples/DatePickerExample.vue";
</script>

# AbpDatePicker

选择日期、时间或本地日期时间。绑定值为字符串，清空后为 `null`。

## 体验组件

修改日期和时间，再清空日期。对比控件中的显示格式与下方的绑定值。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/DatePickerExample.vue

:::

## 选择值类型

| `type`     | 含义         | 绑定值示例         |
| ---------- | ------------ | ------------------ |
| `date`     | 日期         | `2026-10-04`       |
| `time`     | 时间         | `09:30`            |
| `datetime` | 本地日期时间 | `2026-10-04T09:30` |

显示格式取决于当前语言和地区。只有日期时保留原值。如果后端需要 UTC 时间，构造 DTO 时应按实际时区转换。直接追加 `Z` 会把原值标记成 UTC，无法完成时区转换。详见[日期与时区](/zh/utilities/dates)。

`min` 和 `max` 使用与绑定值相同的格式。`clearable` 允许清空，`readonly` 阻止编辑，`disabled` 禁用交互。`calendarFooter` 插槽提供 `close`，可在快捷操作后关闭日历。字段的 ID、描述和错误状态绑定方式见 [Input](./input)。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpDatePicker.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称              | 类型                          | 必填 | 默认值   |
| ----------------- | ----------------------------- | ---- | -------- |
| `modelValue`      | `string \| null \| undefined` | 否   | —        |
| `type`            | `AbpDateType \| undefined`    | 否   | `'date'` |
| `min`             | `string \| null \| undefined` | 否   | —        |
| `max`             | `string \| null \| undefined` | 否   | —        |
| `placeholder`     | `string \| undefined`         | 否   | —        |
| `disabled`        | `boolean \| undefined`        | 否   | —        |
| `readonly`        | `boolean \| undefined`        | 否   | —        |
| `invalid`         | `boolean \| undefined`        | 否   | —        |
| `clearable`       | `boolean \| undefined`        | 否   | —        |
| `id`              | `string \| undefined`         | 否   | —        |
| `name`            | `string \| undefined`         | 否   | —        |
| `ariaDescribedby` | `string \| undefined`         | 否   | —        |
| `ariaLabel`       | `string \| undefined`         | 否   | —        |

### Events

| 名称                | 参数                      |
| ------------------- | ------------------------- |
| `update:modelValue` | `[value: string \| null]` |

### Slots

| 名称             | 上下文                                        |
| ---------------- | --------------------------------------------- |
| `calendarFooter` | `(context: { close: () => void }) => unknown` |

<!-- component-contract:end -->

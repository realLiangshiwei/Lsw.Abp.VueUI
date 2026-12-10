<script setup>
import Example from "../../examples/DatePickerExample.vue";
</script>

# AbpDatePicker

使用字符串、null 模型编辑日期、时间或本地日期时间。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/DatePickerExample.vue

打开日历、编辑时间、清空可选值，输出展示模型字符串。

## 选择值类型

| 类型     | 模型示例         |
| -------- | ---------------- |
| date     | 2026-10-04       |
| time     | 09:30            |
| datetime | 2026-10-04T09:30 |

文化控制显示方式。按业务值选择类型，纯日期保持原值，时间点在构造 DTO 时从目标时区转换。给本地 datetime 拼接 Z 只会标记为 UTC，不进行转换，模型选择见[日期与时区](/zh/utilities/dates)。

min、max 使用对应字符串格式。clearable 允许 null，readonly 阻止编辑，disabled 阻止交互。calendarFooter 提供 close 供快捷操作使用。和 Input 一样绑定字段 id、描述与 invalid。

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

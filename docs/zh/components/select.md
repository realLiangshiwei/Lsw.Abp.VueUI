<script setup>
import Example from "../../examples/SelectExample.vue";
</script>

# AbpSelect

从提供的选项列表选择一个或多个值。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/SelectExample.vue

选择分类，再点击 Clear selections 重置两个模型；Archived 已禁用。

## 选项与选择

选项包含 value、label，可设置 disabled、group。单选保存一个值，多选保存数组。保持值类型一致、String(value) 唯一，Basic Theme 使用该字符串作为选项 key。

label 是已本地化文本，searchable 单选在已提供列表中过滤；远程查询使用 [Typeahead](./typeahead)。option 插槽接收 option、selected。编辑时包含已有选择对应的选项，便于显示标签。当前 Basic Theme 的 clearable 属性未增加清空按钮，按示例通过按钮重置页面模型。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpSelect.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称              | 类型                                                       | 必填 | 默认值 |
| ----------------- | ---------------------------------------------------------- | ---- | ------ |
| `modelValue`      | `AbpOptionValue \| readonly AbpOptionValue[] \| undefined` | 否   | —      |
| `options`         | `readonly AbpOption[]`                                     | 是   | —      |
| `multiple`        | `boolean \| undefined`                                     | 否   | —      |
| `searchable`      | `boolean \| undefined`                                     | 否   | —      |
| `placeholder`     | `string \| undefined`                                      | 否   | —      |
| `disabled`        | `boolean \| undefined`                                     | 否   | —      |
| `readonly`        | `boolean \| undefined`                                     | 否   | —      |
| `invalid`         | `boolean \| undefined`                                     | 否   | —      |
| `clearable`       | `boolean \| undefined`                                     | 否   | —      |
| `id`              | `string \| undefined`                                      | 否   | —      |
| `name`            | `string \| undefined`                                      | 否   | —      |
| `ariaDescribedby` | `string \| undefined`                                      | 否   | —      |
| `ariaLabel`       | `string \| undefined`                                      | 否   | —      |

### Events

| 名称                | 参数                                          |
| ------------------- | --------------------------------------------- |
| `update:modelValue` | `[value: AbpOptionValue \| AbpOptionValue[]]` |

### Slots

| 名称     | 上下文                                                           |
| -------- | ---------------------------------------------------------------- |
| `option` | `(context: { option: AbpOption; selected: boolean }) => unknown` |

<!-- component-contract:end -->

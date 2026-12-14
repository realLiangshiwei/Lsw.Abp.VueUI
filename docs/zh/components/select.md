<script setup>
import Example from "../../examples/SelectExample.vue";
</script>

# AbpSelect

从已有选项中选择一个或多个值。

## 体验组件

选择图书分类，再点击 **Clear selections** 重置单选和多选。**Archived** 选项已禁用。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/SelectExample.vue

:::

## 选项与绑定值

每个选项都要提供 `value` 和已翻译的 `label`，还可以设置 `disabled` 和 `group`。单选绑定一个值，多选绑定数组。Basic Theme 用 `String(value)` 标识选项，请保持值类型一致，并确保转成字符串后仍然唯一。

- 编辑记录时，将已选项加入选项列表，以便显示对应标签。`option` 插槽接收 `option` 和 `selected`。
- 单选模式下，`searchable` 在已有列表中过滤。远程搜索请使用 [Typeahead](./typeahead)。
- 目前 Basic Theme 设置 `clearable` 后也不会显示清空按钮。可以像示例一样用外部按钮重置绑定值。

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

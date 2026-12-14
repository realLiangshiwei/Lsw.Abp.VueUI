<script setup>
import Example from "../examples/SelectExample.vue";
</script>

# AbpSelect

Select one or more values from a list of options.

## Try it

Choose categories, then click **Clear selections** to reset both controls. The **Archived** option is disabled.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/SelectExample.vue

:::

## Options and model values

Give each option a `value` and a localized `label`. You can also set `disabled` and `group`. Single selection stores one value and multiple selection stores an array. Basic Theme identifies options with `String(value)`, so use a consistent value type and keep the resulting strings unique.

- When editing a record, include the selected options so their labels are available. The `option` slot receives `option` and `selected`.
- In single selection mode, `searchable` filters the supplied list. For remote searches, use [Typeahead](./typeahead).
- Basic Theme currently displays no clear button when `clearable` is set. Use a separate button to reset the model as shown above.

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpSelect.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name              | Type                                                       | Required | Default |
| ----------------- | ---------------------------------------------------------- | -------- | ------- |
| `modelValue`      | `AbpOptionValue \| readonly AbpOptionValue[] \| undefined` | No       | —       |
| `options`         | `readonly AbpOption[]`                                     | Yes      | —       |
| `multiple`        | `boolean \| undefined`                                     | No       | —       |
| `searchable`      | `boolean \| undefined`                                     | No       | —       |
| `placeholder`     | `string \| undefined`                                      | No       | —       |
| `disabled`        | `boolean \| undefined`                                     | No       | —       |
| `readonly`        | `boolean \| undefined`                                     | No       | —       |
| `invalid`         | `boolean \| undefined`                                     | No       | —       |
| `clearable`       | `boolean \| undefined`                                     | No       | —       |
| `id`              | `string \| undefined`                                      | No       | —       |
| `name`            | `string \| undefined`                                      | No       | —       |
| `ariaDescribedby` | `string \| undefined`                                      | No       | —       |
| `ariaLabel`       | `string \| undefined`                                      | No       | —       |

### Events

| Name                | Payload                                       |
| ------------------- | --------------------------------------------- |
| `update:modelValue` | `[value: AbpOptionValue \| AbpOptionValue[]]` |

### Slots

| Name     | Context                                                          |
| -------- | ---------------------------------------------------------------- |
| `option` | `(context: { option: AbpOption; selected: boolean }) => unknown` |

<!-- component-contract:end -->

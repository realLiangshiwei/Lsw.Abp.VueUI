<script setup>
import Example from "../examples/SelectExample.vue";
</script>

# AbpSelect

Choose one or several values from a supplied options list.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/SelectExample.vue

Choose categories, then use Clear selections to reset both models. Archived is disabled.

## Options and selection

Each option has value/label and optional disabled/group. Single mode stores one value; multiple stores an array. Keep value types consistent and String(value) unique, as Basic Theme uses that string as the option key.

Labels are already localized text. Searchable single selection filters supplied options locally; use [Typeahead](./typeahead) for remote search. The option slot receives option/selected. When editing, include the selected option so its label is available. The clearable prop currently adds no clear button in Basic Theme; reset the page model with a button as shown above.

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

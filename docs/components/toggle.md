<script setup>
import Example from "../examples/ToggleExample.vue";
</script>

# AbpToggle

Use a checkbox for inclusion, a switch for a setting and radios for a small set of exclusive choices.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/ToggleExample.vue

Checkbox and switch update booleans; radio updates the selected option value.

## Values and labels

The default variant is checkbox. Supply label or aria-label, and give a radio group a meaningful name. Labels are already localized text. Indeterminate displays partial checkbox selection while the page holds the actual selected ids.

Bind disabled/readonly for editing state and invalid for a field error. A mandatory acceptance checkbox uses a validator requiring true; Validators.required accepts a defined false value. See [validation](/utilities/forms).

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpToggle.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name              | Type                                             | Required | Default      |
| ----------------- | ------------------------------------------------ | -------- | ------------ |
| `modelValue`      | `boolean \| AbpOptionValue \| undefined`         | No       | —            |
| `variant`         | `'checkbox' \| 'switch' \| 'radio' \| undefined` | No       | `'checkbox'` |
| `label`           | `string \| undefined`                            | No       | —            |
| `options`         | `readonly AbpOption[] \| undefined`              | No       | —            |
| `disabled`        | `boolean \| undefined`                           | No       | —            |
| `readonly`        | `boolean \| undefined`                           | No       | —            |
| `invalid`         | `boolean \| undefined`                           | No       | —            |
| `indeterminate`   | `boolean \| undefined`                           | No       | —            |
| `id`              | `string \| undefined`                            | No       | —            |
| `name`            | `string \| undefined`                            | No       | —            |
| `ariaDescribedby` | `string \| undefined`                            | No       | —            |
| `ariaLabel`       | `string \| undefined`                            | No       | —            |
| `ariaLabelledby`  | `string \| undefined`                            | No       | —            |
| `ariaControls`    | `string \| undefined`                            | No       | —            |

### Events

| Name                | Payload                              |
| ------------------- | ------------------------------------ |
| `update:modelValue` | `[value: boolean \| AbpOptionValue]` |

### Slots

No named slots.

<!-- component-contract:end -->

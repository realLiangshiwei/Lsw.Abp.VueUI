<script setup>
import Example from "../examples/ToggleExample.vue";
</script>

# AbpToggle

Use a checkbox, switch or radio group to capture a choice.

## Try it

Toggle **Allow borrowing** and **Accept the terms**, then change **Delivery**. The first two controls return booleans and the radio group returns the selected option’s value.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/ToggleExample.vue

:::

## Options and labels

`variant` defaults to `checkbox` and also accepts `switch` or `radio`. Supply a localized `label` or an `aria-label`. Give radio groups a meaningful group name.

`indeterminate` displays partial selection. The page tracks the selected record IDs. Use `disabled` and `readonly` for editing state and `invalid` to mark errors.

For mandatory acceptance, use a validator that explicitly checks for `true`. `Validators.required` accepts the boolean value `false`. See [form validation](/utilities/forms).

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

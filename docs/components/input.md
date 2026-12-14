<script setup>
import Example from "../examples/InputExample.vue";
</script>

# AbpInput

Enter text, numbers, passwords or multiline content.

## Try it

Edit and clear **Copies** to see the numeric model change. The other fields demonstrate length limits, password visibility and multiline input.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/InputExample.vue

:::

## Input types and model values

| `type`           | Model value                   | Common options                                          |
| ---------------- | ----------------------------- | ------------------------------------------------------- |
| `text` (default) | String                        | `maxlength` limits the length                           |
| `number`         | Number or `null` when cleared | `min`, `max` and `step` control the range and increment |
| `password`       | String                        | `revealable` allows the password to be shown            |
| `textarea`       | String                        | `rows` sets the visible line count                      |

With [FormField](./form-field), forward `id`, `describedBy` and `invalid` from its slot to the input. Bind the value to `control.value` and mark the field as touched on `blur` when appropriate. For submission rules, see [form validation](/utilities/forms).

`readonly` allows inspection and copying. `disabled` prevents interaction.

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpInput.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name              | Type                                    | Required | Default  |
| ----------------- | --------------------------------------- | -------- | -------- |
| `modelValue`      | `string \| number \| null \| undefined` | No       | —        |
| `type`            | `AbpInputType \| undefined`             | No       | `'text'` |
| `placeholder`     | `string \| undefined`                   | No       | —        |
| `disabled`        | `boolean \| undefined`                  | No       | —        |
| `readonly`        | `boolean \| undefined`                  | No       | —        |
| `invalid`         | `boolean \| undefined`                  | No       | —        |
| `id`              | `string \| undefined`                   | No       | —        |
| `name`            | `string \| undefined`                   | No       | —        |
| `autocomplete`    | `string \| undefined`                   | No       | —        |
| `rows`            | `number \| undefined`                   | No       | `3`      |
| `min`             | `number \| undefined`                   | No       | —        |
| `max`             | `number \| undefined`                   | No       | —        |
| `step`            | `number \| undefined`                   | No       | —        |
| `maxlength`       | `number \| undefined`                   | No       | —        |
| `revealable`      | `boolean \| undefined`                  | No       | —        |
| `ariaDescribedby` | `string \| undefined`                   | No       | —        |
| `ariaLabel`       | `string \| undefined`                   | No       | —        |

### Events

| Name                | Payload                             |
| ------------------- | ----------------------------------- |
| `update:modelValue` | `[value: string \| number \| null]` |
| `blur`              | `[event: FocusEvent]`               |
| `focus`             | `[event: FocusEvent]`               |

### Slots

No named slots.

<!-- component-contract:end -->

<script setup>
import Example from "../examples/ValidationExample.vue";
</script>

# AbpFormField

Connect an input to its label, hint and validation messages.

## Try it

Submit an empty email, correct it and click **Reset**. Watch when the error appears and disappears.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/ValidationExample.vue

:::

## Bind the input

Pass `id`, `describedBy` and `invalid` from the default slot to the input’s `id`, `aria-describedby` and `invalid` respectively. Use `for` to specify a fixed ID or keep the generated ID. Bind `disabled` directly on the input.

`required` displays a marker. The form validates the value and decides when to pass localized messages to `errors`, such as after a field is touched or the form is submitted. Customize each region with the `label`, `hint` and `errors` slots. See [server validation](/utilities/forms) to map errors to fields and show unmatched errors on the form.

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpFormField.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name       | Type                             | Required | Default    |
| ---------- | -------------------------------- | -------- | ---------- |
| `label`    | `string \| undefined`            | No       | —          |
| `for`      | `string \| undefined`            | No       | —          |
| `required` | `boolean \| undefined`           | No       | —          |
| `hint`     | `string \| undefined`            | No       | —          |
| `errors`   | `readonly string[] \| undefined` | No       | `() => []` |
| `disabled` | `boolean \| undefined`           | No       | —          |

### Events

No component-specific events are declared.

### Slots

| Name      | Context                                               |
| --------- | ----------------------------------------------------- |
| `default` | `(context: AbpFormFieldContext) => unknown`           |
| `label`   | `() => unknown`                                       |
| `hint`    | `() => unknown`                                       |
| `errors`  | `(context: { errors: readonly string[] }) => unknown` |

<!-- component-contract:end -->

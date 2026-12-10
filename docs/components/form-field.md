<script setup>
import Example from "../examples/ValidationExample.vue";
</script>

# AbpFormField

Connect a control to its label, hint and validation messages.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/ValidationExample.vue

Submit an empty email, correct it and Reset. The form owns values/validation; the field displays its messages.

## Wire the default slot

Forward id, describedBy and invalid from the default slot to the input. Set for for a fixed id, or use the generated id. Required displays the marker and errors accepts localized strings. The caller chooses when to pass touched/submitted errors.

Label, hint and errors slots customize those regions. Explicitly bind disabled on the child control. Use [server validation](/utilities/forms) to map backend member errors and display unmatched errors at form level.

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

<script setup>
import Example from "../examples/InputExample.vue";
</script>

# AbpInput

Bind AbpInput to a text, numeric, password or multiline value.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/InputExample.vue

Edit and clear Copies to see its numeric model. The other fields demonstrate length limits, password reveal and a textarea.

## Models and field binding

Text and textarea emit strings; number emits a number or null when cleared. Type defaults to text, and rows controls textarea height. Use revealable with password for a visibility command.

With AbpFormField, forward id, describedBy and invalid from its slot. Bind control.value and mark the form control touched on blur when appropriate. Min/max/step/maxlength configure native editing; [form validators](/utilities/forms) express submission rules. Use readonly for an inspectable value and disabled during unavailable interaction.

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

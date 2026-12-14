<script setup>
import Example from "../examples/DatePickerExample.vue";
</script>

# AbpDatePicker

Pick a date, time or local date and time. The model holds a string or `null` when cleared.

## Try it

Change the date and time, then clear the date. Compare the formatted inputs with the model values below them.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/DatePickerExample.vue

:::

## Choose the value type

| `type`     | Meaning             | Example value      |
| ---------- | ------------------- | ------------------ |
| `date`     | Date only           | `2026-10-04`       |
| `time`     | Time only           | `09:30`            |
| `datetime` | Local date and time | `2026-10-04T09:30` |

The current locale controls the display format. Keep date-only values unchanged. If the backend expects UTC, convert from the intended time zone when building the DTO. Appending `Z` simply labels the original value as UTC. See [dates and time zones](/utilities/dates).

Use the model format for `min` and `max`. Set `clearable` to allow clearing, `readonly` to prevent edits or `disabled` to block interaction. The `calendarFooter` slot exposes `close` for shortcuts. Bind the field ID, description and error state as shown in [Input](./input).

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpDatePicker.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name              | Type                          | Required | Default  |
| ----------------- | ----------------------------- | -------- | -------- |
| `modelValue`      | `string \| null \| undefined` | No       | —        |
| `type`            | `AbpDateType \| undefined`    | No       | `'date'` |
| `min`             | `string \| null \| undefined` | No       | —        |
| `max`             | `string \| null \| undefined` | No       | —        |
| `placeholder`     | `string \| undefined`         | No       | —        |
| `disabled`        | `boolean \| undefined`        | No       | —        |
| `readonly`        | `boolean \| undefined`        | No       | —        |
| `invalid`         | `boolean \| undefined`        | No       | —        |
| `clearable`       | `boolean \| undefined`        | No       | —        |
| `id`              | `string \| undefined`         | No       | —        |
| `name`            | `string \| undefined`         | No       | —        |
| `ariaDescribedby` | `string \| undefined`         | No       | —        |
| `ariaLabel`       | `string \| undefined`         | No       | —        |

### Events

| Name                | Payload                   |
| ------------------- | ------------------------- |
| `update:modelValue` | `[value: string \| null]` |

### Slots

| Name             | Context                                       |
| ---------------- | --------------------------------------------- |
| `calendarFooter` | `(context: { close: () => void }) => unknown` |

<!-- component-contract:end -->

<script setup>
import Example from "../examples/DatePickerExample.vue";
</script>

# AbpDatePicker

Edit a date, time or local date-time using a string/null model.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/DatePickerExample.vue

Open the calendar, edit the time and clear an optional value. The output shows the model strings.

## Choose the value type

| Type     | Model example    |
| -------- | ---------------- |
| date     | 2026-10-04       |
| time     | 09:30            |
| datetime | 2026-10-04T09:30 |

Culture controls display. Choose the type from the business value; keep date-only values unchanged and convert instants from the intended zone when building the DTO. Appending Z to a local datetime labels it UTC without conversion. [Dates and time zones](/utilities/dates) explains the available models.

Min/max use the corresponding string format. Clearable permits null, readonly prevents edits and disabled blocks interaction. calendarFooter receives close for shortcuts. Bind field id/description/invalid like Input.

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

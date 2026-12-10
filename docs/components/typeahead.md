<script setup>
import Example from "../examples/TypeaheadExample.vue";
</script>

# AbpTypeahead

Search candidates on demand and bind the selected identity separately from its label.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/TypeaheadExample.vue

Search, select and clear an author. The local example displays both value and displayValue.

## Search and selected models

modelValue stores the identity; displayValue stores visible text. For editing, initialize both from the detail DTO. Search receives term/signal and returns items. MinLength defaults 1 and debounce 300 ms. Forward signal to the service; catch request failures in the callback and return an empty array with your own error state.

The item slot receives item/active, empty renders search feedback and select receives the chosen item or null.

## Use the Identity users API

Copy this page into an application with the Identity package and an authenticated `/user-assignment` route. The caller needs AbpIdentity.Users. Replace current-user preselection with your detail DTO’s user id/label.

<<< ../examples/RemoteUserLookup.vue

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpTypeahead.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name              | Type                                                                          | Required | Default |
| ----------------- | ----------------------------------------------------------------------------- | -------- | ------- |
| `modelValue`      | `AbpOptionValue \| undefined`                                                 | No       | —       |
| `displayValue`    | `string \| undefined`                                                         | No       | `''`    |
| `search`          | `(term: string, signal: AbortSignal) => Promise<readonly AbpTypeaheadItem[]>` | Yes      | —       |
| `debounce`        | `number \| undefined`                                                         | No       | `300`   |
| `minLength`       | `number \| undefined`                                                         | No       | `1`     |
| `placeholder`     | `string \| undefined`                                                         | No       | —       |
| `disabled`        | `boolean \| undefined`                                                        | No       | —       |
| `readonly`        | `boolean \| undefined`                                                        | No       | —       |
| `invalid`         | `boolean \| undefined`                                                        | No       | —       |
| `clearable`       | `boolean \| undefined`                                                        | No       | —       |
| `id`              | `string \| undefined`                                                         | No       | —       |
| `name`            | `string \| undefined`                                                         | No       | —       |
| `ariaDescribedby` | `string \| undefined`                                                         | No       | —       |
| `ariaLabel`       | `string \| undefined`                                                         | No       | —       |

### Events

| Name                  | Payload                            |
| --------------------- | ---------------------------------- |
| `update:modelValue`   | `[value: AbpOptionValue]`          |
| `update:displayValue` | `[value: string]`                  |
| `select`              | `[item: AbpTypeaheadItem \| null]` |

### Slots

| Name    | Context                                                             |
| ------- | ------------------------------------------------------------------- |
| `item`  | `(context: { item: AbpTypeaheadItem; active: boolean }) => unknown` |
| `empty` | `() => unknown`                                                     |

<!-- component-contract:end -->

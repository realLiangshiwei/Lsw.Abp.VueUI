<script setup>
import Example from "../examples/TypeaheadExample.vue";
</script>

# AbpTypeahead

Search as the user types. Bind the value sent to the API separately from the text displayed in the field.

## Try it

Clear the author, type `Or` and select **George Orwell**. Compare the author ID and name below the field.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/TypeaheadExample.vue

:::

## Search and selection

`modelValue` holds the selected ID and `displayValue` holds the visible text. When editing an existing record, initialize both from the detail DTO.

- `minLength` defaults to 1. The example sets it to 2. The default `debounce` delay is 300 milliseconds.
- `search(term, signal)` returns matching items. Forward `signal` to the request so stale searches can be cancelled. If the request fails, record the error in the callback and return an empty array.
- The `item` slot receives `item` and `active`. The `empty` slot displays feedback for empty results. The `select` event emits the selected item or `null` when cleared.

## Search Identity users

Add the component below to an application with the Identity module and register a route at `/user-assignment` that requires sign-in. The caller needs `AbpIdentity.Users`. The example preselects the current user. For existing records, use the user ID and name from the detail DTO.

::: details View RemoteUserLookup.vue

<<< ../examples/RemoteUserLookup.vue

:::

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

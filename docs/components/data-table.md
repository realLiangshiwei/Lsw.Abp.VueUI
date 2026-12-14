<script setup>
import Example from "../examples/TableExample.vue";
</script>

# AbpDataTable

Define columns with `columns` and pass the records loaded by the page to `data`. The table supports sorting, row selection and expandable details.

## Try it

Select a book, expand its row, then click **Name** or **Price** to sort. Check that the same book stays selected and expanded. On narrow screens, scroll horizontally inside the table to see the price.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/TableExample.vue

:::

## Columns and query models

A column’s `id` is both its sort key and the field it reads by default. Supply `value(row, index)` to calculate a cell value. Pass localized column labels as `header` and use `caption` to give the table an accessible name.

Use the `cell-{id}` slot to customize a cell. It receives `row`, `value` and `index`. The example uses `cell-price` to show two decimal places and the currency.

Clicking a sortable column header updates `sortKey` and `sortOrder`. The example sorts a local array. For server-side sorting, bind these values to the [query state](/utilities/lists).

Set `recordKey` to identify records consistently. The `selected` and `expanded` models store string IDs. Selecting or clearing all rows affects only the current page. Set `loading` during requests and use the `empty` slot to show a message when there are no results.

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpDataTable.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name         | Type                                | Required | Default     |
| ------------ | ----------------------------------- | -------- | ----------- |
| `columns`    | `readonly AbpTableColumn<R>[]`      | Yes      | —           |
| `data`       | `readonly R[]`                      | Yes      | —           |
| `recordKey`  | `AbpTableRecordKey<R> \| undefined` | No       | `undefined` |
| `caption`    | `string \| undefined`               | No       | `undefined` |
| `selectable` | `boolean \| undefined`              | No       | `false`     |
| `expandable` | `boolean \| undefined`              | No       | `false`     |
| `loading`    | `boolean \| undefined`              | No       | `false`     |
| `emptyText`  | `string \| undefined`               | No       | `undefined` |
| `sortKey`    | `string`                            | No       | `''`        |
| `sortOrder`  | `SortOrder`                         | No       | `''`        |
| `selected`   | `string[]`                          | No       | `() => []`  |
| `expanded`   | `string[]`                          | No       | `() => []`  |

### Events

| Name               | Payload              |
| ------------------ | -------------------- |
| `update:sortKey`   | `[value: string]`    |
| `update:sortOrder` | `[value: SortOrder]` |
| `update:selected`  | `[value: string[]]`  |
| `update:expanded`  | `[value: string[]]`  |

### Slots

| Name             | Context                                                         |
| ---------------- | --------------------------------------------------------------- |
| `toolbar`        | `() => unknown`                                                 |
| `expanded-row`   | `(props: { row: R; index: number }) => unknown`                 |
| `empty`          | `() => unknown`                                                 |
| `cell-${string}` | `(props: { row: R; value: unknown; index: number }) => unknown` |

<!-- component-contract:end -->

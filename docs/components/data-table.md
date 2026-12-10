<script setup>
import Example from "../examples/TableExample.vue";
</script>

# AbpDataTable

Render explicit columns over caller-owned records with sorting, selection and detail rows.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/TableExample.vue

Select and expand rows, then sort Name or Price. This example sorts a local array.

## Columns and query models

Column id is its identity, default record field and sort key. Header is localized text; value(row,index) derives content. Cell-{id} receives row/value/index for links or other markup. Caption names the table.

Sortable headers update sortKey/sortOrder; connect them to [query state](/utilities/lists) for server data. recordKey supplies stable identity for selected/expanded string ids. Select-all updates visible-page ids while preserving other selected ids. Loading and empty slots cover request presentation.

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

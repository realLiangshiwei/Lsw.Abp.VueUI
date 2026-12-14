<script setup>
import Example from "../examples/ui-extension-workspace.vue";
</script>

# AbpExtensibleTable

`AbpExtensibleTable` uses the columns and row actions registered by the module. It connects sorting and pagination to `list`.

## Try it

Click **Name** to sort, then use **Edit** to rename a record. Save it and check the updated name and sort order.

<ClientOnly><DocsDemo :example="Example" note="This example only changes local in-memory records; reloading resets them." /></ClientOnly>

::: details View example source

<<< ../examples/ui-extension-workspace.vue

:::

## Registry, data and slots

Before mounting, provide `EXTENSIONS_IDENTIFIER` and an `ExtensionsService` with the columns and row actions registered. The page fetches records and refreshes the list.

- Pass the current page of records to `data`. The `list` service supplies sort state, page number and `totalCount`.
- Use `persistKey` to save hidden column preferences. The table falls back to `list.persistKey`.
- Set `recordKey` to keep `selected` and `expanded` tied to the same records across sorting and paging.

The `permission`, `columnVisible` and `hiddenColumns` settings control entire columns. The `visible` predicate controls whether a cell shows its value for a particular record. The name `__actions` is reserved for the actions column.

On this page, use `cell-{name}` to customize a cell, `actions` to replace row actions or `content` to replace the table. To change the module’s column definitions, see [column contributions](/customization/table-columns).

## Connect the backend

Follow the [example backend guide](/development/example-backend) to add the book catalogue service. Register `catalogExtensions` at application startup and add `CatalogModulePage.vue` to the router. The default application layout already provides toast and confirmation hosts.

::: details View backend integration source

`catalog-extensions.ts`

<<< ../examples/catalog-extensions.ts

`CatalogModulePage.vue`

<<< ../examples/CatalogModulePage.vue

:::

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpExtensibleTable.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name                 | Type                            | Required | Default     |
| -------------------- | ------------------------------- | -------- | ----------- |
| `data`               | `readonly R[]`                  | Yes      | —           |
| `list`               | `ListService`                   | Yes      | —           |
| `recordKey`          | `string \| undefined`           | No       | `undefined` |
| `actionsText`        | `string \| undefined`           | No       | `undefined` |
| `actionsColumnWidth` | `number \| undefined`           | No       | `undefined` |
| `actionsPosition`    | `'start' \| 'end' \| undefined` | No       | `'start'`   |
| `caption`            | `string \| undefined`           | No       | `undefined` |
| `selectable`         | `boolean \| undefined`          | No       | `false`     |
| `expandable`         | `boolean \| undefined`          | No       | `false`     |
| `searchable`         | `boolean \| undefined`          | No       | `false`     |
| `persistKey`         | `string \| undefined`           | No       | `undefined` |
| `selected`           | `string[]`                      | No       | `() => []`  |
| `expanded`           | `string[]`                      | No       | `() => []`  |
| `hiddenColumns`      | `string[]`                      | No       | `() => []`  |

### Events

| Name                   | Payload             |
| ---------------------- | ------------------- |
| `update:selected`      | `[value: string[]]` |
| `update:expanded`      | `[value: string[]]` |
| `update:hiddenColumns` | `[value: string[]]` |

### Slots

| Name             | Context                                                                       |
| ---------------- | ----------------------------------------------------------------------------- |
| `toolbar`        | `() => unknown`                                                               |
| `actions`        | `(props: { row: R; index: number }) => unknown`                               |
| `expanded-row`   | `(props: { row: R; index: number }) => unknown`                               |
| `empty`          | `() => unknown`                                                               |
| `content`        | `(props: { rows: AbpExtensibleRow<R>[]; props: EntityProp<R>[] }) => unknown` |
| `cell-${string}` | `(props: { row: R; value: PropValue; index: number }) => unknown`             |

<!-- component-contract:end -->

<script setup>
import Example from "../examples/ui-extension-workspace.vue";
</script>

# AbpExtensibleTable

Render a reusable module’s configured columns and row actions with list query state.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example only changes local in-memory records; reloading resets them." /></ClientOnly>

<<< ../examples/ui-extension-workspace.vue

Sort and edit local records. The page owns its fetcher and refresh command.

## Registry, data and slots

Provide EXTENSIONS_IDENTIFIER and the assembled ExtensionsService before mounting. Data is the current page; list supplies sort/page refs and totalCount. Column preferences can use the list’s persistKey.

Use cell-{name}, actions or content slots for local rendering. Permission/columnVisible/hiddenColumns filter columns, visible filters a row value, and __actions is reserved. Selected/expanded models use stable record ids. See [column contributions](/customization/table-columns).

## Connect the backend

Install [the teaching catalogue backend](/development/example-backend), then register the extension provider and page below. The normal application layout supplies feedback hosts.

<details>
<summary>Complete service-backed example</summary>

<<< ../examples/catalog-extensions.ts

<<< ../examples/CatalogModulePage.vue

</details>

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

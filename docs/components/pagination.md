<script setup>
import Example from "../examples/PaginationExample.vue";
</script>

# AbpPagination

Update a server query from the pager. Visible page numbers start at 1 and the bound index starts at 0.

## Try it

Go to page 2 and change the page size. Watch how `skipCount` and `maxResultCount` change.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/PaginationExample.vue

:::

## Bind the list query

| Prop       | Binding                        | Meaning            |
| ---------- | ------------------------------ | ------------------ |
| `page`     | `list.page.value`              | Current page index |
| `pageSize` | `list.maxResultCount.value`    | Records per page   |
| `total`    | `totalCount` from the response | Total record count |

Enable `showSizeSelector` to show the page size menu. Supply positive integers accepted by the API in `pageSizes`.

Render the current record range on the page if needed. [ExtensibleTable](./extensible-table) includes the range and pager. After deleting the last row on a page, select a valid remaining page. See [list queries](/utilities/lists).

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpPagination.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name               | Type                             | Required | Default                   |
| ------------------ | -------------------------------- | -------- | ------------------------- |
| `page`             | `number`                         | Yes      | —                         |
| `pageSize`         | `number`                         | Yes      | —                         |
| `total`            | `number`                         | Yes      | —                         |
| `siblingCount`     | `number \| undefined`            | No       | `1`                       |
| `showSizeSelector` | `boolean \| undefined`           | No       | —                         |
| `pageSizes`        | `readonly number[] \| undefined` | No       | `() => [10, 25, 50, 100]` |
| `disabled`         | `boolean \| undefined`           | No       | —                         |
| `ariaLabel`        | `string \| undefined`            | No       | —                         |

### Events

| Name              | Payload           |
| ----------------- | ----------------- |
| `update:page`     | `[value: number]` |
| `update:pageSize` | `[value: number]` |

### Slots

No named slots.

<!-- component-contract:end -->

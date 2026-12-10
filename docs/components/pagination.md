<script setup>
import Example from "../examples/PaginationExample.vue";
</script>

# AbpPagination

Bind a zero-based page and page size to a server query.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/PaginationExample.vue

Change page/size and compare the request offsets. Visible page numbers start at 1.

## Connect the list

Bind page to list.page.value, pageSize to list.maxResultCount.value and total to the returned totalCount. Enable showSizeSelector for the size dropdown and use positive pageSizes accepted by the endpoint.

The caller renders any record-range sentence; ExtensibleTable includes its own summary/pager. After deleting the last row on a page, the page command selects a valid remaining page. See [lists](/utilities/lists).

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

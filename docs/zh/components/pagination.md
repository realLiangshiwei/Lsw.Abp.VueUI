<script setup>
import Example from "../../examples/PaginationExample.vue";
</script>

# AbpPagination

将从零开始的页码与每页数量连接到服务端查询。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/PaginationExample.vue

修改页码、数量并观察请求偏移；可见页码从 1 开始。

## 连接列表

page 绑定 list.page.value，pageSize 绑定 list.maxResultCount.value，total 绑定返回的 totalCount。通过 showSizeSelector 展示数量下拉，pageSizes 使用端点接受的正数。

记录区间文字由调用者显示；ExtensibleTable 已组合区间与分页。删除某页最后一条后，页面命令选择有效剩余页，见[列表](/zh/utilities/lists)。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpPagination.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称               | 类型                             | 必填 | 默认值                    |
| ------------------ | -------------------------------- | ---- | ------------------------- |
| `page`             | `number`                         | 是   | —                         |
| `pageSize`         | `number`                         | 是   | —                         |
| `total`            | `number`                         | 是   | —                         |
| `siblingCount`     | `number \| undefined`            | 否   | `1`                       |
| `showSizeSelector` | `boolean \| undefined`           | 否   | —                         |
| `pageSizes`        | `readonly number[] \| undefined` | 否   | `() => [10, 25, 50, 100]` |
| `disabled`         | `boolean \| undefined`           | 否   | —                         |
| `ariaLabel`        | `string \| undefined`            | 否   | —                         |

### Events

| 名称              | 参数              |
| ----------------- | ----------------- |
| `update:page`     | `[value: number]` |
| `update:pageSize` | `[value: number]` |

### Slots

没有命名插槽。

<!-- component-contract:end -->

<script setup>
import Example from "../../examples/PaginationExample.vue";
</script>

# AbpPagination

使用分页控件更新服务端查询。界面页码从 1 开始，绑定值从 0 开始。

## 体验组件

切换到第 2 页，再调整每页条数，观察 `skipCount` 和 `maxResultCount` 如何变化。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/PaginationExample.vue

:::

## 绑定列表查询

| 属性       | 绑定值                      | 含义       |
| ---------- | --------------------------- | ---------- |
| `page`     | `list.page.value`           | 当前页索引 |
| `pageSize` | `list.maxResultCount.value` | 每页条数   |
| `total`    | 返回结果的 `totalCount`     | 记录总数   |

开启 `showSizeSelector` 可显示每页条数选择器。`pageSizes` 中的正整数必须在接口允许的范围内。

页面可以自行显示当前记录范围。[ExtensibleTable](./extensible-table) 已包含范围和分页控件。删除当前页最后一条记录后，记得切换到有效页码。详见[列表查询](/zh/utilities/lists)。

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

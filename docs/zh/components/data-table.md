<script setup>
import Example from "../../examples/TableExample.vue";
</script>

# AbpDataTable

用 `columns` 定义列，把页面加载的记录传给 `data`。表格支持排序、勾选和展开详情。

## 体验组件

勾选并展开一本书，再点击 **Name** 或 **Price** 排序。检查选中和展开的行是否仍是同一本书。窄屏上可在表格内左右滑动查看价格。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/TableExample.vue

:::

## 列与查询模型

列的 `id` 同时用作排序键和默认取值字段。需要计算单元格的值时，提供 `value(row, index)`。`header` 接收已本地化的列标题，`caption` 为表格提供可访问名称。

要自定义单元格内容，使用 `cell-{id}` 插槽。它接收 `row`、`value` 和 `index`。上例用 `cell-price` 给价格保留两位小数并加上货币单位。

点击可排序的列标题会更新 `sortKey` 和 `sortOrder`。示例在页面内对数组排序。使用服务端排序时，把这两个值绑定到[查询状态](/zh/utilities/lists)。

用 `recordKey` 指定稳定的记录标识。`selected` 和 `expanded` 保存字符串 ID，全选或取消全选只影响当前页。请求期间设置 `loading`，没有数据时用 `empty` 插槽显示提示。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpDataTable.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称         | 类型                                | 必填 | 默认值      |
| ------------ | ----------------------------------- | ---- | ----------- |
| `columns`    | `readonly AbpTableColumn<R>[]`      | 是   | —           |
| `data`       | `readonly R[]`                      | 是   | —           |
| `recordKey`  | `AbpTableRecordKey<R> \| undefined` | 否   | `undefined` |
| `caption`    | `string \| undefined`               | 否   | `undefined` |
| `selectable` | `boolean \| undefined`              | 否   | `false`     |
| `expandable` | `boolean \| undefined`              | 否   | `false`     |
| `loading`    | `boolean \| undefined`              | 否   | `false`     |
| `emptyText`  | `string \| undefined`               | 否   | `undefined` |
| `sortKey`    | `string`                            | 否   | `''`        |
| `sortOrder`  | `SortOrder`                         | 否   | `''`        |
| `selected`   | `string[]`                          | 否   | `() => []`  |
| `expanded`   | `string[]`                          | 否   | `() => []`  |

### Events

| 名称               | 参数                 |
| ------------------ | -------------------- |
| `update:sortKey`   | `[value: string]`    |
| `update:sortOrder` | `[value: SortOrder]` |
| `update:selected`  | `[value: string[]]`  |
| `update:expanded`  | `[value: string[]]`  |

### Slots

| 名称             | 上下文                                                          |
| ---------------- | --------------------------------------------------------------- |
| `toolbar`        | `() => unknown`                                                 |
| `expanded-row`   | `(props: { row: R; index: number }) => unknown`                 |
| `empty`          | `() => unknown`                                                 |
| `cell-${string}` | `(props: { row: R; value: unknown; index: number }) => unknown` |

<!-- component-contract:end -->
